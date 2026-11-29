import GlassCard from "@/components/ui/glass-card";
import { WEEKDAYS } from "@/lib/calendar";
import { cn } from "@/lib/utils";
import PaymentChip from "./PaymentChip";

/** The month as a grid, from tablet width up. Phones get the day list instead. */
export default function MonthGrid({ cells, onSelect }) {
  return (
    <GlassCard variant="flush" className="hidden md:block">
      <div className="grid grid-cols-7 border-b border-[var(--hairline)]">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="px-2 py-2 text-center text-caption uppercase tracking-[0.12em] text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell, index) => (
          <div
            key={cell?.date ?? `empty-${index}`}
            className={cn(
              "min-h-[104px] border-b border-r border-[var(--hairline)] p-1.5",
              index % 7 === 6 && "border-r-0",
              cell?.isToday && "bg-[var(--soft)]",
            )}
          >
            {cell && (
              <>
                <p
                  className={cn(
                    "numeric mb-1 text-caption",
                    cell.isToday ? "font-semibold text-primary" : "text-muted-foreground",
                  )}
                >
                  {cell.day}
                </p>
                <div className="space-y-1">
                  {cell.payments.map((payment) => (
                    <PaymentChip key={payment.id} payment={payment} onSelect={onSelect} />
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </GlassCard>
  );
}