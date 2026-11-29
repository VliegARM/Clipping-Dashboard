import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { completeObjective, createObjective } from "@/lib/objectives-fns";
import { readableError } from "@/lib/errors";
import ObjectiveComposer from "@/components/objectives/ObjectiveComposer";
import ObjectiveRow from "@/components/objectives/ObjectiveRow";
import ClientReminderRow from "@/components/objectives/ClientReminderRow";

function GroupHeading({ title, caption, count }) {
  return (
    <div className="mb-1 flex items-baseline justify-between gap-2">
      <h3 className="text-label font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {title}
      </h3>
      <span className="numeric text-caption text-muted-foreground">{count}</span>
      {caption}
    </div>
  );
}

/**
 * Team tasks plus the client reminders generated from start dates and snapshots.
 * The reminders are derived on the server and are never stored as objectives.
 */
export default function DailyObjectives({
  objectives = [],
  objectiveCounts,
  reminders = [],
  loading,
}) {
  const queryClient = useQueryClient();
  const addObjective = useServerFn(createObjective);
  const finishObjective = useServerFn(completeObjective);
  const [pending, setPending] = useState(null);

  const open = objectives.filter((objective) => objective.status !== "DONE");
  const done = objectives.filter((objective) => objective.status === "DONE").slice(0, 5);

  async function handleAdd(title) {
    setPending("add");
    try {
      await addObjective({ data: { title } });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Objective added");
    } finally {
      setPending(null);
    }
  }

  async function handleComplete(objective) {
    setPending(objective.id);
    try {
      await finishObjective({ data: { id: objective.id } });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Objective completed", { description: objective.title });
    } catch (error) {
      toast.error(readableError(error, "The objective could not be completed."));
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-section font-semibold text-foreground">Daily objectives</h2>
        <p className="mt-1 max-w-3xl text-caption leading-relaxed text-muted-foreground">
          Tasks the team sets for itself, plus client reminders. The reminders support the agency's
          30-day views-increase refund commitment: a client nearing day 30 without a recorded views
          increase is flagged so the channel gets reviewed. They prompt a review and do not promise
          results.
        </p>
      </div>

      <GlassCard>
        <ObjectiveComposer onAdd={handleAdd} pending={pending === "add"} />

        {loading ? (
          <div className="mt-4 space-y-2" aria-busy="true">
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div>
              <GroupHeading title="Tasks" count={objectiveCounts?.open ?? open.length} />
              {open.length === 0 ? (
                <p className="py-2 text-caption text-muted-foreground">
                  Nothing open. Add an objective above.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--hairline)]">
                  {open.map((objective) => (
                    <ObjectiveRow
                      key={objective.id}
                      objective={objective}
                      onComplete={handleComplete}
                      pending={pending === objective.id}
                    />
                  ))}
                </ul>
              )}
            </div>

            <div>
              <GroupHeading title="Client reminders" count={reminders.length} />
              {reminders.length === 0 ? (
                <p className="py-2 text-caption text-muted-foreground">
                  No client is inside the last week before day 30 without a views increase.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--hairline)]">
                  {reminders.map((reminder) => (
                    <ClientReminderRow key={reminder.clientId} reminder={reminder} />
                  ))}
                </ul>
              )}
            </div>

            {done.length > 0 && (
              <div>
                <GroupHeading title="Recently done" count={objectiveCounts?.done ?? done.length} />
                <ul className="divide-y divide-[var(--hairline)]">
                  {done.map((objective) => (
                    <ObjectiveRow key={objective.id} objective={objective} onComplete={() => {}} />
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </section>
  );
}