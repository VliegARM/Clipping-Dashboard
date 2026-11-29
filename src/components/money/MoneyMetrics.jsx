import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/currency";
import { formatPercent, monthLabel } from "@/lib/money";
import { cn } from "@/lib/utils";

function Card({ label, value, suffix, caption, tone }) {
  return (
    <GlassCard variant="compact">
      <p className="text-caption uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span
          className={cn(
            "numeric text-section font-semibold",
            tone === "danger" ? "text-danger" : "text-foreground",
          )}
        >
          {value}
        </span>
        {suffix && (
          <span className="numeric text-caption font-medium text-muted-foreground">{suffix}</span>
        )}
      </p>
      <p className="mt-1 text-caption leading-relaxed text-muted-foreground">{caption}</p>
    </GlassCard>
  );
}

export default function MoneyMetrics({ metrics, monthKey, loading }) {
  if (loading || !metrics) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {[0, 1, 2, 3, 4, 5, 6].map((card) => (
          <GlassCard key={card} variant="compact">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-28" />
            <Skeleton className="mt-2 h-3 w-40" />
          </GlassCard>
        ))}
      </div>
    );
  }

  const month = monthLabel(monthKey);
  const missing = Number(metrics.clientsMissingFee) || 0;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Card
        label="MRR"
        value={formatMoney(metrics.mrr)}
        caption={
          missing > 0
            ? `Monthly fees of active clients · ${missing} client${missing === 1 ? "" : "s"} with no fee set excluded`
            : "Monthly fees of active clients"
        }
      />
      <Card
        label="Team cost"
        value={formatMoney(metrics.teamCost)}
        caption={
          missing > 0
            ? "Active assigned team members · clients with no fee set excluded"
            : "Active assigned team members"
        }
      />
      <Card
        label="Gross delivery margin"
        value={formatMoney(metrics.grossMargin)}
        suffix={formatPercent(metrics.grossMarginPercent)}
        caption="MRR minus active team cost, before overheads"
      />
      <Card
        label="Setup revenue"
        value={formatMoney(metrics.setupRevenueThisMonth)}
        caption={`Setup fees paid in ${month}`}
      />
      <Card
        label="Monthly collected"
        value={formatMoney(metrics.monthlyCollectedThisMonth)}
        caption={`Monthly fees paid in ${month}`}
      />
      <Card
        label="Outstanding"
        value={formatMoney(metrics.outstanding)}
        caption={
          metrics.overdueCount > 0
            ? `Unpaid, all dates · ${metrics.overdueCount} overdue (${formatMoney(metrics.overdueAmount)})`
            : "Unpaid, all dates"
        }
        tone="danger"
      />
      <Card
        label="Projected ARR"
        value={formatMoney(metrics.projectedArr)}
        caption="MRR × 12"
      />
    </div>
  );
}