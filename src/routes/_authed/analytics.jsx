import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAnalyticsOverview } from "@/lib/analytics-fns";
import { useAuth } from "@/lib/AuthContext";
import { can } from "@/lib/accessPolicy";
import { NAV_ITEMS } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import AnalyticsControls from "@/components/analytics/AnalyticsControls";
import AnalyticsMetrics from "@/components/analytics/AnalyticsMetrics";
import AnalyticsCharts from "@/components/analytics/AnalyticsCharts";
import PortfolioTable from "@/components/analytics/PortfolioTable";
import ManualSnapshotDialog from "@/components/analytics/ManualSnapshotDialog";
import {
  AnalyticsDisconnected,
  AnalyticsEmpty,
  AnalyticsNoClients,
} from "@/components/analytics/AnalyticsStates";

const page = NAV_ITEMS[8];

export const Route = createFileRoute("/_authed/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { user } = useAuth();
  const canWrite = can(user, "operations.write");
  const [mode, setMode] = useState("ALL");
  const [clientId, setClientId] = useState(null);
  const [range, setRange] = useState("90");
  const [formOpen, setFormOpen] = useState(false);
  const queryClient = useQueryClient();
  const overview = useServerFn(getAnalyticsOverview);

  const query = useQuery({
    queryKey: ["analytics", mode, clientId, range],
    queryFn: () =>
      overview({
        data: { mode, clientId: mode === "CLIENT" ? clientId ?? undefined : undefined, range },
      }),
    placeholderData: keepPreviousData,
  });

  const data = query.data;
  const snapshotDays = data?.trend?.snapshotDays ?? 0;
  const comparisonLabel = data?.range?.days ? `the previous ${data.range.days} days` : null;

  const changeMode = (next) => {
    if (next === "CLIENT" && !clientId) {
      const first = data?.clientOptions?.[0]?.value;
      if (!first) return;
      setClientId(first);
    }
    setMode(next);
  };

  const stateCard = !data
    ? null
    : data.clientCount === 0
      ? <AnalyticsNoClients />
      : !data.hasAnySnapshots
        ? data.analysisAvailable
          ? <AnalyticsEmpty mode={data.mode} />
          : <AnalyticsDisconnected />
        : snapshotDays === 0
          ? (
              <AnalyticsEmpty
                mode={data.mode}
                range={data.range}
                hasSnapshots
                onShowAll={() => setRange("all")}
              />
            )
          : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-title font-semibold text-foreground">Analytics</h1>
          <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
            {page.purpose}
          </p>
        </div>
        {canWrite && (
          <Button onClick={() => setFormOpen(true)} className="h-11 shrink-0 rounded-[12px]">
            Add snapshot
          </Button>
        )}
      </header>

      {query.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">Analytics could not be loaded.</p>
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
      ) : (
        <>
          <AnalyticsControls
            mode={data?.mode ?? mode}
            onMode={changeMode}
            clientId={data?.clientId ?? clientId}
            onClient={setClientId}
            clientOptions={data?.clientOptions ?? []}
            range={range}
            onRange={setRange}
            rangeOptions={data?.rangeOptions ?? []}
            canPickClient={(data?.clientOptions?.length ?? 0) > 0}
          />

          {query.isPending ? (
            <>
              <AnalyticsMetrics loading />
              <AnalyticsCharts loading />
            </>
          ) : (
            <>
              {stateCard}

              {data.clientCount > 0 && snapshotDays > 0 && (
                <>
                  <AnalyticsMetrics
                    metrics={data.metrics}
                    mode={data.mode}
                    range={data.range}
                    comparisonLabel={comparisonLabel}
                  />
                  <AnalyticsCharts trend={data.trend} />
                </>
              )}

              {data.mode === "ALL" && data.clientCount > 0 && (
                <PortfolioTable rows={data.portfolio} />
              )}
            </>
          )}
        </>
      )}

      <ManualSnapshotDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        clientOptions={data?.clientOptions ?? []}
        today={data?.today ?? ""}
        syncConnected={Boolean(data?.analysisAvailable)}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ["analytics"] })}
      />
    </div>
  );
}