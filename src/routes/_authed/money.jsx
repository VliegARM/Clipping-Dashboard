import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { can } from "@/lib/accessPolicy";
import { getMoneyOverview } from "@/lib/server-fns";
import { NAV_ITEMS } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import MoneyMetrics from "@/components/money/MoneyMetrics";
import MoneyCharts from "@/components/money/MoneyCharts";
import MoneyWarnings from "@/components/money/MoneyWarnings";
import MoneyStatusBar from "@/components/money/MoneyStatusBar";
import SetupChecklist from "@/components/money/SetupChecklist";
import MrrBreakdown from "@/components/money/MrrBreakdown";
import PaymentFilters from "@/components/money/PaymentFilters";
import PaymentsTable from "@/components/money/PaymentsTable";
import PaymentActionDialog from "@/components/money/PaymentActionDialog";

const page = NAV_ITEMS[1];
const EMPTY_FILTERS = { month: "ALL", status: "ALL", clientId: "ALL", type: "ALL" };
const EMPTY_TOTALS = {
  monthlyFee: 0,
  teamCost: 0,
  margin: 0,
  marginPercent: null,
  clientsMissingFee: 0,
};

export const Route = createFileRoute("/_authed/money")({
  head: () => ({
    meta: [
      { title: "Money · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: MoneyPage,
});

function MoneyPage() {
  const { user } = useAuth();
  const canMarkPaid = can(user, "operations.act");
  const canReopen = can(user, "operations.write");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [action, setAction] = useState(null);
  const queryClient = useQueryClient();
  const overview = useServerFn(getMoneyOverview);

  const query = useQuery({
    queryKey: ["money", filters],
    queryFn: () =>
      overview({
        data: {
          month: filters.month === "ALL" ? undefined : filters.month,
          status: filters.status === "ALL" ? undefined : filters.status,
          clientId: filters.clientId === "ALL" ? undefined : filters.clientId,
          type: filters.type === "ALL" ? undefined : filters.type,
        },
      }),
    placeholderData: keepPreviousData,
  });

  const data = query.data;
  const hasFilters = Object.values(filters).some((value) => value !== "ALL");
  // Nothing commercial is tracked yet: show the setup checklist instead of empty charts.
  const isEmpty = Boolean(data) && data.counts.activeClients === 0 && !data.hasAnyPayments;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-title font-semibold text-foreground">Money</h1>
          <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
            {page.purpose}
          </p>
        </div>
        <MoneyStatusBar
          updatedAt={query.dataUpdatedAt || null}
          refreshing={query.isFetching}
          onRefresh={() => query.refetch()}
        />
      </header>

      {query.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">Money could not be loaded.</p>
          <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            {query.error?.message || "The request failed. Your data is unchanged."}
          </p>
          <Button
            variant="outline"
            onClick={() => query.refetch()}
            className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Retry
          </Button>
        </GlassCard>
      ) : isEmpty ? (
        <SetupChecklist />
      ) : (
        <>
          <MoneyMetrics
            metrics={data?.metrics}
            monthKey={data?.monthKey}
            loading={query.isPending}
          />

          <MoneyWarnings warnings={data?.warnings ?? []} />

          <MoneyCharts charts={data?.charts} loading={query.isPending} />

          <MrrBreakdown
            rows={data?.breakdown ?? []}
            totals={data?.totals ?? EMPTY_TOTALS}
            loading={query.isPending}
          />

          <GlassCard variant="compact">
            <PaymentFilters
              values={filters}
              onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
              onClear={() => setFilters(EMPTY_FILTERS)}
              monthOptions={data?.monthOptions ?? []}
              clientOptions={data?.clientOptions ?? []}
              hasFilters={hasFilters}
            />
          </GlassCard>

          <PaymentsTable
            rows={data?.rows ?? []}
            loading={query.isPending}
            hasAnyPayments={Boolean(data?.hasAnyPayments)}
            hasFilters={hasFilters}
            onClear={() => setFilters(EMPTY_FILTERS)}
            canMarkPaid={canMarkPaid}
            canReopen={canReopen}
            onAction={setAction}
          />
        </>
      )}

      <PaymentActionDialog
        open={action !== null}
        onOpenChange={(open) => setAction(open ? action : null)}
        payment={action?.payment ?? null}
        mode={action?.mode ?? "mark"}
        today={data?.today}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["money"] })}
      />
    </div>
  );
}