import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/currency";
import { formatPercent, monthLabel } from "@/lib/money";
import { cn } from "@/lib/utils";

function Card({ label, value, caption, tone }) {
  return (
    <GlassCard variant="compact">
      <p className="text-caption uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p
        className={cn(
          "numeric mt-1 text-section font-semibold",
          tone === "success" && "text-success",
          tone === "danger" && "text-danger",
          !tone && "text-foreground",
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-caption leading-relaxed text-muted-foreground">{caption}</p>
    </GlassCard>
  );
}

/** The selected month's cash position, derived from the same Payment rows the grid shows. */
export default function CalendarTotals({ totals, monthKey, loading }) {
  if (loading || !totals) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
        {[0, 1, 2, 3].map((card) => (
          <GlassCard key={card} variant="compact">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-6 w-28" />
            <Skeleton className="mt-2 h-3 w-36" />
          </GlassCard>
        ))}
      </div>
    );
  }

  const month = monthLabel(monthKey);
  const unpaid = Number(totals.unpaidCount) || 0;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Card
        label="Collected"
        value={formatMoney(totals.collected)}
        caption={`Paid in ${month}`}
        tone="success"
      />
      <Card label="Expected" value={formatMoney(totals.expected)} caption={`Due in ${month}`} />
      <Card
        label="Outstanding"
        value={formatMoney(totals.outstanding)}
        caption={
          unpaid > 0
            ? `${unpaid} payment${unpaid === 1 ? "" : "s"} still unpaid`
            : "Every payment in this month is paid"
        }
        tone={totals.outstanding > 0 ? "danger" : undefined}
      />
      <Card
        label="Collection rate"
        value={formatPercent(totals.rate)}
        caption={`Collected share of ${month}`}
      />
    </div>
  );
}