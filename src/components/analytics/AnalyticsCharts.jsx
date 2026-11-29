import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import TrendChart from "@/components/analytics/TrendChart";
import { formatCompact, formatCount, formatCtr, formatHours } from "@/lib/analytics";

/** The four trends, in the same order and colours in both modes. */
export default function AnalyticsCharts({ trend, loading }) {
  if (loading || !trend) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-busy="true">
        {[0, 1, 2, 3].map((card) => (
          <GlassCard key={card} variant="compact">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-2 h-3 w-48" />
            <Skeleton className="mt-3 h-[220px] w-full" />
          </GlassCard>
        ))}
      </div>
    );
  }

  const { points, gapDays } = trend;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <TrendChart
        title="Views"
        caption="Views recorded on each snapshot day"
        points={points}
        dataKey="views"
        color="hsl(var(--chart-1))"
        format={formatCount}
        axisFormat={formatCompact}
        gapDays={gapDays}
      />
      <TrendChart
        title="Subscribers"
        caption="Subscribers gained on each snapshot day"
        points={points}
        dataKey="subscribers"
        color="hsl(var(--chart-2))"
        format={formatCount}
        axisFormat={formatCompact}
        gapDays={gapDays}
      />
      <TrendChart
        title="Watch hours"
        caption="Watch hours recorded on each snapshot day"
        points={points}
        dataKey="watchHours"
        color="hsl(var(--chart-3))"
        format={formatHours}
        axisFormat={formatHours}
        gapDays={gapDays}
      />
      <TrendChart
        title="Impressions CTR"
        caption="Click-through rate on each snapshot day"
        points={points}
        dataKey="ctr"
        color="hsl(var(--chart-5))"
        format={formatCtr}
        axisFormat={formatCtr}
        gapDays={gapDays}
      />
    </div>
  );
}