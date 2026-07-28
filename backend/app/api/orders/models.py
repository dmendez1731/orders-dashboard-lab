from enum import StrEnum

from pydantic import BaseModel, Field

# Columns expected in the uploaded spreadsheet, in order. Also the field set of
# an order record everywhere in the app.
ORDER_COLUMNS = [
    "order_id",
    "customer_name",
    "category",
    "product",
    "amount",
    "status",
    "created_at",
]


class OrderStatus(StrEnum):
    pending = "pending"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"


class Order(BaseModel):
    order_id: str
    customer_name: str
    category: str
    product: str
    amount: float
    status: OrderStatus
    # ISO-8601 timestamp, kept as a string to preserve the exact value coming
    # from the spreadsheet (e.g. "2026-10-06T10:21:00Z").
    created_at: str

    model_config = {"from_attributes": True}


class OrderListResponse(BaseModel):
    items: list[Order]
    total: int
    limit: int
    offset: int


class TopItem(BaseModel):
    product: str
    order_count: int
    total_amount: float


class CategoryStat(BaseModel):
    category: str
    order_count: int
    total_amount: float


class TrendsResponse(BaseModel):
    top_items: list[TopItem]
    category_breakdown: list[CategoryStat]


class UploadResponse(BaseModel):
    inserted: int = Field(..., description="Number of order rows persisted from the spreadsheet")
