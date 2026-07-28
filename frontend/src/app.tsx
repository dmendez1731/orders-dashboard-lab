import { DashboardStats } from "@/components/dashboard-stats";
import { OrdersTable } from "@/components/orders-table";
import { Trends } from "@/components/trends";
import { UploadOrders } from "@/components/upload-orders";
import { Toaster } from "@/components/ui/sonner";

export function App() {
  return (
    <div className="min-h-screen bg-surface">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-24 -right-16 size-[28rem] rounded-full bg-[var(--md-sys-color-primary-container)] opacity-40 blur-3xl" />
        <div className="absolute top-1/3 -left-20 size-[22rem] rounded-full bg-accent opacity-50 blur-3xl" />
        <div className="absolute right-1/4 bottom-0 size-[18rem] rounded-full bg-secondary opacity-40 blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/40 bg-[color-mix(in_oklab,var(--md-sys-color-surface)_82%,var(--md-sys-color-primary-container))]">
        <div className="mx-auto max-w-[90rem] px-4 pt-8 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-medium tracking-[0.12em] text-primary uppercase">
                Operations
              </p>
              <h1 className="mt-2 font-heading text-4xl leading-tight font-normal tracking-tight text-foreground sm:text-5xl">
                Orders
              </h1>
              <p className="mt-3 text-base leading-6 text-muted-foreground">
                Import a spreadsheet, watch trends update, and work the live
                order feed from one place.
              </p>
            </div>
            <div className="w-full max-w-xl lg:pb-1">
              <UploadOrders />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[90rem] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <DashboardStats />

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <aside className="rounded-3xl bg-surface-container-low/80 p-6 lg:col-span-4 lg:sticky lg:top-6">
            <Trends />
          </aside>

          <div className="min-w-0 lg:col-span-8">
            <OrdersTable />
          </div>
        </div>
      </main>

      <Toaster />
    </div>
  );
}
