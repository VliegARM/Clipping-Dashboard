import { Button } from "@/components/ui/button";
import { formatDate, relativeTime } from "@/lib/dates";

export default function ObjectiveRow({ objective, onComplete, pending }) {
  const done = objective.status === "DONE";
  const meta = done
    ? [
        objective.completedBy ? `Done by ${objective.completedBy}` : "Done",
        objective.completedAt ? relativeTime(objective.completedAt) : null,
      ]
    : [
        objective.createdByName ? `Added by ${objective.createdByName}` : null,
        objective.dueDate ? `for ${formatDate(objective.dueDate)}` : null,
      ];

  return (
    <li className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p
          className={
            done
              ? "text-body text-muted-foreground line-through"
              : "text-body font-medium text-foreground"
          }
        >
          {objective.title}
        </p>
        <p className="mt-0.5 text-caption text-muted-foreground">
          {meta.filter(Boolean).join(" · ")}
        </p>
        {objective.notes && (
          <p className="mt-1 text-caption leading-relaxed text-muted-foreground">{objective.notes}</p>
        )}
      </div>
      {!done && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => onComplete(objective)}
          disabled={pending}
          className="h-9 shrink-0 rounded-[10px] border-[var(--hairline)] bg-[var(--soft)]"
        >
          {pending ? "Saving" : "Mark done"}
        </Button>
      )}
    </li>
  );
}