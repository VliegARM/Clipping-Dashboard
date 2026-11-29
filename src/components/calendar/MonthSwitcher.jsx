import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { shiftMonthKey } from "@/lib/calendar";
import { monthLabel } from "@/lib/money";

export default function MonthSwitcher({ monthKey, currentMonth, onChange }) {
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Previous month"
        onClick={() => onChange(shiftMonthKey(monthKey, -1))}
        className="h-11 w-11 rounded-[12px]"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </Button>
      <p className="numeric min-w-[7.5rem] text-center text-body font-medium text-foreground">
        {monthLabel(monthKey)}
      </p>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Next month"
        onClick={() => onChange(shiftMonthKey(monthKey, 1))}
        className="h-11 w-11 rounded-[12px]"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>
      {monthKey !== currentMonth && (
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange(currentMonth)}
          className="ml-1 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
        >
          This month
        </Button>
      )}
    </div>
  );
}