import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCount, formatCtr, formatHours } from "@/lib/analytics";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

function Change({ value, label }) {
  if (!value) {
    return <span className="text-muted-foreground">Change unavailable</span>;
  }
  const Icon = value.tone === "up" ? ArrowUpRight : value.tone === "down" ? ArrowDownRight : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium",
        value.tone === "up" ? "text-success" : value.tone === "down" ? "text-danger" : "text-muted-foreground",
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="numeric">{value.text}</span>
      {label ? <span className="font-normal text-muted-foreground">{label}</span> : null}
    </span>
  );
}

function Card({ label, value, caption, change, changeLabel }) {
  return (
    <GlassCard variant="compact">
      <p className="text-caption uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className="numeric mt-1 text-section font-semibold text-foreground">{value}</p>
      <p className="mt-1.5 text-caption leading-relaxed text-muted-foreground">
        <Change value={change} label={changeLabel} />
      </p>
      <p className="mt-0.5 text-caption leading-relaxed text-muted-foreground">{caption}</p>
    </GlassCard>
  );
}

function change(value, text, label) {
  if (value === null || value === undefined) return null;
  return { text, label, tone: value > 0 ? "up" : value < 0 ? "down" : "flat" };
}

export default function AnalyticsMetrics({ metrics, mode, range, comparisonLabel, loading }) {
  if (loading || !metrics) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
        {[0, 1, 2, 3].map((card) => (
          <GlassCard key={card} variant="compact">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-24" />
            <Skeleton className="mt-2 h-3 w-36" />
          </GlassCard>
        ))}
      </div>
    );
  }

  const scope = mode === "CLIENT" ? "This client" : `Across ${metrics.clientCount} client${metrics.clientCount === 1 ? "" : "s"}`;
  const windowLabel = range.days ? `the last ${range.days} days` : "all snapshots on record";
  const snapshotLine = metrics.snapshotDate
    ? `${scope} · latest snapshot ${formatDate(metrics.snapshotDate)}${
        metrics.previousDate ? `, compared with ${formatDate(metrics.previousDate)}` : ", no earlier snapshot to compare with"
      }`
    : `${scope} · no snapshot in this range`;

  return (
    <div className="space-y-2">
      <p className="text-caption text-muted-foreground">{snapshotLine}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          label="Subscribers"
          value={formatCount(metrics.subscribers.value)}
          change={change(
            metrics.subscribers.change,
            metrics.subscribers.change === null ? "" : formatCount(Math.abs(metrics.subscribers.change)),
            "vs previous snapshot",
          )}
          caption="Subscribers gained on the latest snapshot day"
        />
        <Card
          label="Total views"
          value={formatCount(metrics.views.value)}
          change={change(
            metrics.views.change,
            metrics.views.change === null ? "" : formatCount(Math.abs(metrics.views.change)),
            comparisonLabel ? `vs ${comparisonLabel}` : undefined,
          )}
          caption={`Total across ${windowLabel}`}
        />
        <Card
          label="Watch hours"
          value={formatHours(metrics.watchHours.value)}
          change={change(
            metrics.watchHours.change,
            metrics.watchHours.change === null ? "" : formatHours(Math.abs(metrics.watchHours.change)),
            comparisonLabel ? `vs ${comparisonLabel}` : undefined,
          )}
          caption={`Total across ${windowLabel}`}
        />
        <Card
          label="Impressions CTR"
          value={formatCtr(metrics.ctr.value)}
          change={change(
            metrics.ctr.change,
            metrics.ctr.change === null ? "" : `${formatHours(Math.abs(metrics.ctr.change))} pp`,
            "vs previous snapshot",
          )}
          caption="Click-through rate on the latest snapshot day"
        />
      </div>
      {mode === "ALL" ? (
        <p className="text-caption leading-relaxed text-muted-foreground">
          Subscribers and CTR use each client's newest snapshot; views and watch hours add up every
          snapshot in the window.
        </p>
      ) : null}
    </div>
  );
}