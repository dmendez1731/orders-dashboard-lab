from fastapi import APIRouter, File, Path, Query, UploadFile

from app.api.orders.controller import OrderController
from app.api.orders.models import (
    Order,
    OrderListResponse,
    OrderStatus,
    TrendsResponse,
    UploadResponse,
)

router = APIRouter()


@router.post("/upload", response_model=UploadResponse)
async def upload_orders(file: UploadFile = File(..., description="Orders spreadsheet (.xlsx)")):
    content = await file.read()
    controller = OrderController()
    return await controller.upload_orders(content)


# Declared before "/{order_id}" so the path parameter does not capture "trends".
@router.get("/trends", response_model=TrendsResponse)
async def get_trends():
    controller = OrderController()
    return await controller.get_trends()


@router.get("", response_model=OrderListResponse)
async def list_orders(
    status: OrderStatus | None = Query(None, description="Filter by order status"),
    limit: int = Query(50, description="Page size", ge=1, le=1000),
    offset: int = Query(0, description="Rows to skip", ge=0),
):
    controller = OrderController()
    status_value = status.value if status else None
    return await controller.list_orders(status=status_value, limit=limit, offset=offset)


@router.get("/{order_id}", response_model=Order)
async def get_order(order_id: str = Path(..., description="Order ID to retrieve")):
    controller = OrderController()
    return await controller.get_order(order_id)
