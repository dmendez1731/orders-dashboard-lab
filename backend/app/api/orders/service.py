from app.api.orders.ingest import parse_orders_excel
from app.api.orders.models import (
    CategoryStat,
    Order,
    OrderListResponse,
    TopItem,
    TrendsResponse,
    UploadResponse,
)
from app.api.orders.repository import OrderRepository
from app.core.errors.custom_errors import AppError, BadRequestError, InternalServerError, NotFoundError
from app.core.logger import get_logger


class OrderService:
    def __init__(self):
        self.repository = OrderRepository()
        self.logger = get_logger()

    async def list_orders(self, status: str | None, limit: int, offset: int) -> OrderListResponse:
        try:
            records, total = await self.repository.list_orders(status=status, limit=limit, offset=offset)
            items = [Order.model_validate(record) for record in records]
            return OrderListResponse(items=items, total=total, limit=limit, offset=offset)
        except AppError:
            raise
        except Exception as e:
            self.logger.error("list_orders_failed", error=str(e))
            raise InternalServerError() from e

    async def get_order(self, order_id: str) -> Order:
        try:
            record = await self.repository.get_order(order_id)
            if record is None:
                raise NotFoundError(message="Order not found", details={"order_id": order_id})
            return Order.model_validate(record)
        except AppError:
            raise
        except Exception as e:
            self.logger.error("get_order_failed", order_id=order_id, error=str(e))
            raise InternalServerError() from e

    async def get_trends(self) -> TrendsResponse:
        try:
            trends = await self.repository.get_trends()
            return TrendsResponse(
                top_items=[TopItem.model_validate(item) for item in trends["top_items"]],
                category_breakdown=[CategoryStat.model_validate(item) for item in trends["category_breakdown"]],
            )
        except AppError:
            raise
        except Exception as e:
            self.logger.error("get_trends_failed", error=str(e))
            raise InternalServerError() from e

    async def upload_orders(self, content: bytes) -> UploadResponse:
        try:
            if not content:
                raise BadRequestError(message="Uploaded file is empty")

            records = parse_orders_excel(content)
            inserted = await self.repository.save_orders(records)
            return UploadResponse(inserted=inserted)
        except AppError:
            raise
        except Exception as e:
            self.logger.error("upload_orders_failed", error=str(e))
            raise InternalServerError() from e
