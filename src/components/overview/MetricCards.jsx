import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/currency";
import { formatPercent, monthLabel } from "@/lib/money";
import { cn } from "@/lib/utils";

function Card({ to, label, value, suffix, caption, tone }) {
  return (
    <Link
      to={to}
      className="group block rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <GlassCard variant="compact" className="h-full transition-colors group-hover:bg-[var(--hover)]">
        <p className="flex items-center justify-between gap-2 text-caption uppercase tracking-[0.12em] text-muted-foreground">
          {label}
          <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
        </p>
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
    </Link>
  );
}

/** The five headline numbers, each linking to the page that owns the detail. */
export default function MetricCards({ metrics, monthKey, loading }) {
  if (loading || !metrics) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-busy="true">
        {[0, 1, 2, 3, 4].map((card) => (
          <GlassCard key={card} variant="compact">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-3 h-6 w-24" />
            <Skeleton className="mt-2 h-3 w-32" />
          </GlassCard>
        ))}
      </div>
    );
  }

  const month = monthLabel(monthKey);
  const missing = Number(metrics.clientsMissingFee) || 0;
  const overdue = Number(metrics.overdueCount) || 0;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <Card
        to="/money"
        label="Current MRR"
        value={formatMoney(metrics.mrr)}
        caption={
          missing > 0
            ? `Active monthly fees · ${missing} client${missing === 1 ? "" : "s"} with no fee set excluded`
            : "Monthly fees of active clients"
        }
      />
      <Card
        to="/clients"
        label="Active clients"
        value={String(metrics.activeClients)}
        caption="Channels the team is producing for"
      />
      <Card
        to="/money"
        label="Collected this month"
        value={formatMoney(metrics.collectedThisMonth)}
        caption={`Setup and monthly fees paid in ${month}`}
      />
      <Card
        to="/money"
        label="Outstanding"
        value={formatMoney(metrics.outstanding)}
        caption={
          overdue > 0
            ? `Unpaid, all dates · ${overdue} overdue (${formatMoney(metrics.overdueAmount)})`
            : "Unpaid, all dates"
        }
        tone="danger"
      />
      <Card
        to="/money"
        label="Gross delivery margin"
        value={formatMoney(metrics.grossMargin)}
        suffix={formatPercent(metrics.grossMarginPercent)}
        caption="MRR minus active team cost, before overheads"
      />
    </div>
  );
}