import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchOrders, queryKeys } from "@/api/client";
import type { OrderStatus } from "@/lib/types";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatAmount, formatDate } from "@/lib/utils";

const PAGE_SIZE = 20;

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const statusVariant: Record<
  OrderStatus,
  "default" | "secondary" | "tertiary" | "destructive"
> = {
  pending: "secondary",
  shipped: "tertiary",
  delivered: "default",
  cancelled: "destructive",
};

export function OrdersTable() {
  const [status, setStatus] = useState("all");
  const [offset, setOffset] = useState(0);

  const params = {
    status: (status === "all" ? "" : status) as OrderStatus | "",
    limit: PAGE_SIZE,
    offset,
  };

  const { data, isPending, isError, isFetching } = useQuery({
    queryKey: queryKeys.orders.list(params),
    queryFn: () => fetchOrders(params),
  });

  const total = data?.total ?? 0;
  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + PAGE_SIZE, total);
  const canPrev = offset > 0;
  const canNext = offset + PAGE_SIZE < total;

  function handleStatusChange(value: string | null) {
    if (value == null) return;
    setStatus(value);
    setOffset(0);
  }

  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse and filter the live order feed
          </p>
        </div>
        <div>
          <label htmlFor="status-filter" className="sr-only">
            Status
          </label>
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger id="status-filter" className="min-w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-outline-variant/50 bg-surface-container-lowest">
        {isPending ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState
            title="Orders unavailable"
            description="The API isn’t reachable yet. Once the backend is up, this table fills automatically."
            className="m-4 min-h-56 border-0 bg-transparent"
          />
        ) : data.items.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="Upload an Excel spreadsheet to populate the feed."
            className="m-4 min-h-56 border-0 bg-transparent"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((order) => (
                <TableRow key={order.order_id}>
                  <TableCell className="font-mono text-xs tracking-wide">
                    {order.order_id}
                  </TableCell>
                  <TableCell>{order.customer_name}</TableCell>
                  <TableCell>{order.category}</TableCell>
                  <TableCell>{order.product}</TableCell>
                  <TableCell className="tabular-nums">
                    {formatAmount(order.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[order.status]}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {!isPending && !isError && total > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Showing {pageStart}–{pageEnd} of {total}
            {isFetching ? " · updating…" : ""}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!canPrev}
              onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!canNext}
              onClick={() => setOffset((o) => o + PAGE_SIZE)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
