export type OrderStatus = "pending" | "shipped" | "delivered" | "cancelled";

export type Order = {
  order_id: string;
  customer_name: string;
  category: string;
  product: string;
  amount: number;
  status: OrderStatus;
  created_at: string;
};

export type HealthResponse = {
  status: "ok";
};

export type OrdersListParams = {
  status?: OrderStatus | "";
  limit?: number;
  offset?: number;
};

export type OrdersListResponse = {
  items: Order[];
  total: number;
  limit: number;
  offset: number;
};

export type TrendsResponse = {
  top_items: {
    product: string;
    order_count: number;
    total_amount: number;
  }[];
  category_breakdown: {
    category: string;
    order_count: number;
    total_amount: number;
  }[];
};

export type UploadResponse = {
  inserted: number;
};
