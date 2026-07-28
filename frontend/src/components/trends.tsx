import { useQuery } from "@tanstack/react-query";
import { fetchTrends, queryKeys } from "@/api/client";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatAmount } from "@/lib/utils";

export function Trends() {
  const { data, isPending, isError } = useQuery({
    queryKey: queryKeys.trends,
    queryFn: fetchTrends,
  });

  const maxCategoryAmount = data
    ? Math.max(...data.category_breakdown.map((c) => c.total_amount), 1)
    : 1;
  const maxItemCount = data
    ? Math.max(...data.top_items.map((i) => i.order_count), 1)
    : 1;

  return (
    <section className="flex h-full flex-col gap-6">
      <div>
        <h2 className="font-heading text-2xl font-normal tracking-tight text-foreground">
          Insights
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          What’s moving across products and categories
        </p>
      </div>

      {isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      ) : isError ? (
        <EmptyState
          title="Insights unavailable"
          description="Start the backend API to load product and category trends."
        />
      ) : (
        <>
          <div>
            <h3 className="mb-3 text-xs font-medium tracking-[0.08em] text-primary uppercase">
              Top products
            </h3>
            {data.top_items.length === 0 ? (
              <EmptyState
                title="No products yet"
                description="Upload an orders spreadsheet to populate rankings."
                className="min-h-32"
              />
            ) : (
              <ol className="space-y-3">
                {data.top_items.slice(0, 6).map((item, index) => {
                  const width = Math.round(
                    (item.order_count / maxItemCount) * 100,
                  );
                  return (
                    <li key={item.product} className="group">
                      <div className="mb-1.5 flex items-baseline justify-between gap-3">
                        <div className="flex min-w-0 items-baseline gap-2">
                          <span className="w-5 shrink-0 text-sm tabular-nums text-muted-foreground">
                            {index + 1}
                          </span>
                          <span className="truncate font-medium text-foreground">
                            {item.product}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {item.order_count} · {formatAmount(item.total_amount)}
                        </span>
                      </div>
                      <div className="ml-7 h-2 overflow-hidden rounded-full bg-surface-container-highest">
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-500"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-xs font-medium tracking-[0.08em] text-primary uppercase">
              Categories
            </h3>
            {data.category_breakdown.length === 0 ? (
              <EmptyState
                title="No categories yet"
                description="Category share appears after the first upload."
                className="min-h-32"
              />
            ) : (
              <ul className="space-y-4">
                {data.category_breakdown.map((category) => {
                  const width = Math.round(
                    (category.total_amount / maxCategoryAmount) * 100,
                  );
                  return (
                    <li key={category.category}>
                      <div className="mb-2 flex items-baseline justify-between gap-3">
                        <span className="font-medium text-foreground">
                          {category.category}
                        </span>
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {formatAmount(category.total_amount)}
                        </span>
                      </div>
                      <div
                        className="h-3 overflow-hidden rounded-full bg-surface-container-highest"
                        role="progressbar"
                        aria-valuenow={width}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${category.category} revenue share`}
                      >
                        <div
                          className="h-full rounded-full bg-tertiary transition-[width] duration-500"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}
