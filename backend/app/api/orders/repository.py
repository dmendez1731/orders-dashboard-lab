import os
import tempfile

import pandas as pd

from app.api.orders.models import ORDER_COLUMNS
from app.core.errors.custom_errors import AppError, StorageError
from app.core.logger import get_logger
from app.core.settings import get_settings

# Number of ranked products returned by the trends endpoint. The frontend shows
# the top 6; we return a few more so the list stays useful without being large.
TOP_ITEMS_LIMIT = 10


class OrderRepository:
    """Flat-file persistence for orders — THE seam that moves to Postgres on Day 2.

    Every read re-parses the parquet cache and every upload rewrites it wholesale.
    That is deliberately the "wrong" long-term choice: it is what motivates the
    Day 2 migration. When you repoint this class at Postgres, keep the public
    method signatures below stable — the service, controller, and routes above
    do not need to change.

    Query semantics that any replacement MUST reproduce exactly:
      * list_orders  -> ORDER BY created_at DESC, order_id ASC; then OFFSET/LIMIT.
      * get_trends   -> top_items:  GROUP BY product,  ORDER BY order_count DESC,
                                     total_amount DESC, product ASC, LIMIT 10.
                        categories: GROUP BY category, ORDER BY total_amount DESC,
                                     category ASC.
      * amounts are summed then rounded to 2 decimals.
    """

    def __init__(self):
        self.logger = get_logger()

    @property
    def _path(self) -> str:
        return get_settings().orders_cache_path

    def _read_frame(self) -> pd.DataFrame:
        """Load the whole cache. Returns an empty (typed) frame when absent."""
        if not os.path.exists(self._path):
            return pd.DataFrame(columns=ORDER_COLUMNS)
        try:
            return pd.read_parquet(self._path)
        except Exception as e:
            self.logger.error("failed_to_read_orders_cache", path=self._path, error=str(e))
            raise StorageError(message="Failed to read orders store") from e

    def _write_frame(self, frame: pd.DataFrame) -> None:
        """Persist the whole cache atomically (write to a temp file, then rename)."""
        directory = os.path.dirname(self._path) or "."
        try:
            os.makedirs(directory, exist_ok=True)
            fd, tmp_path = tempfile.mkstemp(suffix=".parquet", dir=directory)
            os.close(fd)
            frame.to_parquet(tmp_path, index=False)
            os.replace(tmp_path, self._path)
        except Exception as e:
            self.logger.error("failed_to_write_orders_cache", path=self._path, error=str(e))
            raise StorageError(message="Failed to write orders store") from e

    async def list_orders(self, status: str | None, limit: int, offset: int) -> tuple[list[dict], int]:
        try:
            frame = self._read_frame()

            if status:
                frame = frame[frame["status"] == status]

            total = int(len(frame))

            frame = frame.sort_values(
                by=["created_at", "order_id"],
                ascending=[False, True],
                kind="mergesort",  # stable sort — keeps pagination deterministic
            )

            page = frame.iloc[offset : offset + limit]
            return page.to_dict(orient="records"), total
        except AppError:
            raise
        except Exception as e:
            self.logger.error("failed_to_list_orders", error=str(e))
            raise StorageError() from e

    async def get_order(self, order_id: str) -> dict | None:
        try:
            frame = self._read_frame()
            match = frame[frame["order_id"] == order_id]
            if match.empty:
                return None
            return match.iloc[0].to_dict()
        except AppError:
            raise
        except Exception as e:
            self.logger.error("failed_to_get_order", order_id=order_id, error=str(e))
            raise StorageError() from e

    async def get_trends(self) -> dict:
        try:
            frame = self._read_frame()

            if frame.empty:
                return {"top_items": [], "category_breakdown": []}

            top_items = (
                frame.groupby("product", as_index=False)
                .agg(order_count=("order_id", "size"), total_amount=("amount", "sum"))
                .sort_values(
                    by=["order_count", "total_amount", "product"],
                    ascending=[False, False, True],
                    kind="mergesort",
                )
                .head(TOP_ITEMS_LIMIT)
            )

            category_breakdown = (
                frame.groupby("category", as_index=False)
                .agg(order_count=("order_id", "size"), total_amount=("amount", "sum"))
                .sort_values(
                    by=["total_amount", "category"],
                    ascending=[False, True],
                    kind="mergesort",
                )
            )

            return {
                "top_items": self._round_amounts(top_items).to_dict(orient="records"),
                "category_breakdown": self._round_amounts(category_breakdown).to_dict(orient="records"),
            }
        except AppError:
            raise
        except Exception as e:
            self.logger.error("failed_to_compute_trends", error=str(e))
            raise StorageError() from e

    async def save_orders(self, records: list[dict]) -> int:
        """Persist parsed spreadsheet rows, replacing whatever the cache held.

        On Day 2 this becomes a bulk insert into Postgres (and the Day 3
        single-order endpoint reuses the same write path for one record).
        """
        try:
            frame = pd.DataFrame(records, columns=ORDER_COLUMNS)
            frame["amount"] = frame["amount"].astype(float)
            self._write_frame(frame)
            self.logger.info("saved_orders", count=len(frame), path=self._path)
            return int(len(frame))
        except AppError:
            raise
        except Exception as e:
            self.logger.error("failed_to_save_orders", error=str(e))
            raise StorageError() from e

    @staticmethod
    def _round_amounts(frame: pd.DataFrame) -> pd.DataFrame:
        frame = frame.copy()
        frame["order_count"] = frame["order_count"].astype(int)
        frame["total_amount"] = frame["total_amount"].astype(float).round(2)
        return frame
