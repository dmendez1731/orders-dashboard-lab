import io

import pandas as pd

from app.api.orders.models import ORDER_COLUMNS
from app.core.errors.custom_errors import BadRequestError
from app.core.logger import get_logger

logger = get_logger()


def parse_orders_excel(content: bytes) -> list[dict]:
    """Parse an uploaded ``.xlsx`` file into a list of order records.

    Validates that every expected column is present and coerces types so the
    stored rows are consistent regardless of how Excel typed the cells. Raises
    ``BadRequestError`` for anything the caller could fix (unreadable file,
    missing columns).
    """
    try:
        frame = pd.read_excel(io.BytesIO(content))
    except Exception as e:
        logger.warning("failed_to_parse_spreadsheet", error=str(e))
        raise BadRequestError(
            message="Could not read the uploaded file as an Excel spreadsheet",
            details={"expected_format": "xlsx"},
        ) from e

    missing = [column for column in ORDER_COLUMNS if column not in frame.columns]
    if missing:
        raise BadRequestError(
            message="Spreadsheet is missing required columns",
            details={"missing_columns": missing, "expected_columns": ORDER_COLUMNS},
        )

    # Keep only the columns we know about, in canonical order.
    frame = frame[ORDER_COLUMNS].copy()

    # Coerce types: amount is numeric, everything else is a trimmed string.
    frame["amount"] = pd.to_numeric(frame["amount"], errors="coerce")
    if frame["amount"].isna().any():
        raise BadRequestError(
            message="Column 'amount' contains values that are not numbers",
            details={"column": "amount"},
        )
    frame["amount"] = frame["amount"].astype(float)

    for column in ["order_id", "customer_name", "category", "product", "status", "created_at"]:
        frame[column] = frame[column].astype(str).str.strip()

    logger.info("parsed_spreadsheet", rows=len(frame))
    return frame.to_dict(orient="records")
