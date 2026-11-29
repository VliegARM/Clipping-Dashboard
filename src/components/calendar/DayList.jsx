import GlassCard from "@/components/ui/glass-card";
import { formatDate } from "@/lib/dates";
import PaymentChip from "./PaymentChip";

/** The same month as a list of days, for phones where a 7-column grid cannot read. */
export default function DayList({ cells, onSelect }) {
  const days = cells.filter((cell) => cell && cell.payments.length > 0);

  if (days.length === 0) {
    return (
      <GlassCard variant="compact" className="md:hidden">
        <p className="text-body font-medium text-foreground">Nothing due this month</p>
        <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
          Payments appear on the day their due date falls.
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-2 md:hidden">
      {days.map((cell) => (
        <GlassCard key={cell.date} variant="compact">
          <p className="numeric mb-2 text-caption uppercase tracking-[0.12em] text-muted-foreground">
            {formatDate(cell.date)}
          </p>
          <div className="space-y-1.5">
            {cell.payments.map((payment) => (
              <PaymentChip key={payment.id} payment={payment} onSelect={onSelect} />
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );
}