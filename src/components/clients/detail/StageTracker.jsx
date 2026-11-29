import { cn } from "@/lib/utils";
import { STAGES } from "@/lib/clients";
import { relativeTime } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";

const SOURCE_LABEL = { MANUAL: "Recorded manually", AI_DISCORD: "Recorded from Discord" };

export default function StageTracker({ progress, canMove, onMove }) {
  const current = progress[0] ?? null;
  const currentIndex = STAGES.findIndex((stage) => stage.value === current?.stage);

  return (
    <GlassCard variant="flush">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hairline)] px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-section font-semibold text-foreground">Production stage</h2>
          <p className="mt-1 text-caption text-muted-foreground">
            {current
              ? `${SOURCE_LABEL[current.source] ?? "Recorded"} · updated ${relativeTime(current.updatedAt ?? current.created_date)}`
              : "No stage recorded yet"}
            {progress.length > 1 ? ` · ${progress.length} changes on record` : ""}
          </p>
        </div>
        {canMove && (
          <Button
            variant="outline"
            onClick={() => onMove(current?.stage ?? STAGES[0].value)}
            className="h-11 shrink-0 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Move stage
          </Button>
        )}
      </header>

      <div className="overflow-x-auto px-4 py-5">
        <ol className="flex min-w-[680px] items-start">
          {STAGES.map((stage, index) => {
            const isCurrent = index === currentIndex;
            const isDone = currentIndex > -1 && index < currentIndex;
            return (
              <li key={stage.value} className="relative flex-1">
                {index < STAGES.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-1/2 top-[7px] h-px w-full",
                      isDone ? "bg-primary/50" : "bg-[var(--hairline)]",
                    )}
                  />
                )}
                <button
                  type="button"
                  disabled={!canMove}
                  onClick={() => onMove(stage.value)}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-label={canMove ? `Move client to ${stage.label}` : stage.label}
                  className={cn(
                    "relative z-10 flex w-full flex-col items-center gap-2 rounded-[10px] px-1 py-1 text-center transition-colors",
                    canMove && !isCurrent && "hover:bg-[var(--hover)]",
                    !canMove && "cursor-default",
                  )}
                >
                  <span
                    className={cn(
                      "h-[15px] w-[15px] rounded-full border",
                      isCurrent
                        ? "border-primary bg-primary ring-4 ring-primary/15"
                        : isDone
                          ? "border-primary/60 bg-primary/60"
                          : "border-[var(--hairline)] bg-[var(--surface-2)]",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[0.7rem] leading-tight",
                      isCurrent ? "font-semibold text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {stage.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {current?.notes && (
        <p className="border-t border-[var(--hairline)] px-5 py-3 text-caption leading-relaxed text-muted-foreground">
          <span className="text-foreground">Note:</span> {current.notes}
        </p>
      )}
    </GlassCard>
  );
}