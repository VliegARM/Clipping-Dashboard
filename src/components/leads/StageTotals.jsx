import { formatMoney } from "@/lib/currency";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium";

/** What each stage holds: how many leads, and the money they represent. */
export default function StageTotals({ stages = [] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {stages.map((stage) => (
        <div
          key={stage.value}
          className="rounded-[16px] border border-[var(--hairline)] bg-[var(--glass)] p-4 shadow-glass backdrop-blur-[36px]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className={cn(PILL, stage.tone)}>{stage.label}</span>
            <span className="numeric text-caption text-muted-foreground">{stage.count}</span>
          </div>
          <p className="numeric mt-2 text-card font-semibold text-foreground">
            {formatMoney(stage.upfront)}
          </p>
          <p className="mt-0.5 text-caption text-muted-foreground">
            upfront · {formatMoney(stage.monthly)} monthly
          </p>
        </div>
      ))}
    </div>
  );
}