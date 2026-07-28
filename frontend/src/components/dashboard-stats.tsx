import { useQuery } from "@tanstack/react-query";
import { fetchOrders, fetchTrends, queryKeys } from "@/api/client";
import { formatAmount } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

function StatTile({
  label,
  value,
  hint,
  tone = "primary",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "primary" | "secondary" | "tertiary";
}) {
  const toneClass = {
    primary: "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]",
    secondary: "bg-secondary text-secondary-foreground",
    tertiary: "bg-accent text-accent-foreground",
  }[tone];

  return (
    <div className={`rounded-2xl px-5 py-4 ${toneClass}`}>
      <p className="text-xs font-medium tracking-[0.06em] uppercase opacity-80">
        {label}
      </p>
      <p className="mt-2 truncate font-heading text-3xl leading-none tracking-tight">
        {value}
      </p>
      {hint ? <p className="mt-2 text-xs opacity-70">{hint}</p> : null}
    </div>
  );
}

export function DashboardStats() {
  const trends = useQuery({
    queryKey: queryKeys.trends,
    queryFn: fetchTrends,
  });
  const orders = useQuery({
    queryKey: queryKeys.orders.list({ limit: 1, offset: 0 }),
    queryFn: () => fetchOrders({ limit: 1, offset: 0 }),
  });

  if (trends.isPending || orders.isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (trends.isError || orders.isError) {
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile label="Orders" value="—" hint="Waiting on API" tone="primary" />
        <StatTile label="Categories" value="—" hint="Waiting on API" tone="secondary" />
        <StatTile label="Top product" value="—" hint="Waiting on API" tone="tertiary" />
      </div>
    );
  }

  const categoryCount = trends.data.category_breakdown.length;
  const topProduct = trends.data.top_items[0];
  const topRevenue = trends.data.category_breakdown.reduce(
    (sum, c) => sum + c.total_amount,
    0,
  );

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <StatTile
        label="Orders"
        value={orders.data.total.toLocaleString()}
        hint="In the current dataset"
        tone="primary"
      />
      <StatTile
        label="Categories"
        value={String(categoryCount)}
        hint={formatAmount(topRevenue) + " total revenue"}
        tone="secondary"
      />
      <StatTile
        label="Top product"
        value={topProduct?.product ?? "—"}
        hint={
          topProduct
            ? `${topProduct.order_count} orders · ${formatAmount(topProduct.total_amount)}`
            : "Upload data to see leaders"
        }
        tone="tertiary"
      />
    </div>
  );
}
