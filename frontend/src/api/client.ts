import type {
  HealthResponse,
  Order,
  OrdersListParams,
  OrdersListResponse,
  TrendsResponse,
  UploadResponse,
} from "@/lib/types";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, init);

  if (!response.ok) {
    const body = await response.text();
    throw new ApiError(response.status, body || response.statusText);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const queryKeys = {
  health: ["health"] as const,
  orders: {
    all: ["orders"] as const,
    list: (params: OrdersListParams) => ["orders", "list", params] as const,
    detail: (orderId: string) => ["orders", "detail", orderId] as const,
  },
  trends: ["trends"] as const,
};

export function fetchHealth() {
  return request<HealthResponse>("/health");
}

export function fetchOrders(params: OrdersListParams = {}) {
  const search = new URLSearchParams();

  if (params.status) search.set("status", params.status);
  if (params.limit != null) search.set("limit", String(params.limit));
  if (params.offset != null) search.set("offset", String(params.offset));

  const query = search.toString();
  return request<OrdersListResponse>(`/orders${query ? `?${query}` : ""}`);
}

export function fetchOrder(orderId: string) {
  return request<Order>(`/orders/${orderId}`);
}

export function fetchTrends() {
  return request<TrendsResponse>("/orders/trends");
}

export function uploadOrders(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return request<UploadResponse>("/orders/upload", {
    method: "POST",
    body: formData,
  });
}
