import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getDashboard } from "@/lib/dashboard-fns";
import { NAV_ITEMS } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import MetricCards from "@/components/overview/MetricCards";
import DeliveryOverview from "@/components/overview/DeliveryOverview";
import DailyObjectives from "@/components/overview/DailyObjectives";
import IntegrationWelcome from "@/components/integrations/IntegrationWelcome";

const page = NAV_ITEMS[0];

export const Route = createFileRoute("/_authed/")({
  head: () => ({
    meta: [
      { title: "Dashboard · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const fetchDashboard = useServerFn(getDashboard);
  const query = useQuery({ queryKey: ["dashboard"], queryFn: () => fetchDashboard() });
  const data = query.data;

  return (
    <div className="space-y-5">
      <IntegrationWelcome />
      <header>
        <h1 className="text-title font-semibold text-foreground">Dashboard</h1>
        <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
          {page.purpose}
        </p>
      </header>

      {query.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">The dashboard could not be loaded.</p>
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
          <MetricCards
            metrics={data?.metrics}
            monthKey={data?.monthKey}
            loading={query.isPending}
          />
          <DeliveryOverview clients={data?.delivery ?? []} loading={query.isPending} />
          <DailyObjectives
            objectives={data?.objectives ?? []}
            objectiveCounts={data?.objectiveCounts}
            reminders={data?.reminders ?? []}
            loading={query.isPending}
          />
        </>
      )}
    </div>
  );
}