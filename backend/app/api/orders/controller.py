from app.api.orders.models import Order, OrderListResponse, TrendsResponse, UploadResponse
from app.api.orders.service import OrderService


class OrderController:
    def __init__(self):
        self.service = OrderService()

    async def list_orders(self, status: str | None, limit: int, offset: int) -> OrderListResponse:
        return await self.service.list_orders(status=status, limit=limit, offset=offset)

    async def get_order(self, order_id: str) -> Order:
        return await self.service.get_order(order_id)

    async def get_trends(self) -> TrendsResponse:
        return await self.service.get_trends()

    async def upload_orders(self, content: bytes) -> UploadResponse:
        return await self.service.upload_orders(content)
