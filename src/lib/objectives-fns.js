import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { londonToday } from "@/lib/money";

function displayName(user) {
  return user?.full_name || user?.email || "Team member";
}

/** Adds a daily objective for the team. Anyone signed in may add one. */
export const createObjective = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      title: z.string().trim().min(1).max(160),
      notes: z.string().trim().max(500).optional(),
      dueDate: z.string().max(30).optional(),
    }),
  )
  .handler(({ data, context }) =>
    context.getBase44().entities.Objective.create({
      title: data.title,
      notes: data.notes || undefined,
      dueDate: data.dueDate || londonToday(),
      status: "OPEN",
      createdByName: displayName(context.user),
    }),
  );

/**
 * Completing is the only change an objective takes. The write is limited to the
 * completion fields, so a completed task keeps its text and author.
 */
export const completeObjective = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const objective = await base44.entities.Objective.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!objective) {
      throw Object.assign(new Error("This objective no longer exists."), { status: 404 });
    }
    if (objective.status === "DONE") {
      throw Object.assign(new Error("This objective is already done."), { status: 400 });
    }
    return base44.asServiceRole.entities.Objective.update(objective.id, {
      status: "DONE",
      completedAt: new Date().toISOString(),
      completedBy: displayName(context.user),
    });
  });