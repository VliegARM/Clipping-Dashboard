import { Link } from "@tanstack/react-router";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

const PILL = "inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-caption font-medium";

/** A generated prompt, never a stored task: it disappears once views have increased. */
export default function ClientReminderRow({ reminder }) {
  const past = reminder.daysLeft < 0;
  const snapshots = Number(reminder.snapshots) || 0;

  return (
    <li className="flex flex-col gap-1.5 py-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <Link
          to="/clients/$clientId"
          params={{ clientId: reminder.clientId }}
          className="text-body font-medium text-foreground underline-offset-4 hover:underline"
        >
          {reminder.name}
        </Link>
        <p className="mt-0.5 text-caption leading-relaxed text-muted-foreground">
          {snapshots === 0
            ? "No analytics snapshots recorded since the start date"
            : `Views have not increased across ${snapshots} snapshot${snapshots === 1 ? "" : "s"}`}
          {reminder.lastSnapshotDate ? ` · last ${formatDate(reminder.lastSnapshotDate)}` : ""}
        </p>
      </div>
      <span className={cn(PILL, past ? "status-danger" : "status-primary")}>
        {past ? `Day ${reminder.day} · past the 30-day mark` : `Day ${reminder.day} of 30`}
      </span>
    </li>
  );
}