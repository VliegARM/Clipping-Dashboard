import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { buildStageTotals, LEAD_STAGES } from "@/lib/leads";

const statuses = LEAD_STAGES.map((stage) => stage.value);

/** The pipeline: every lead with its money, plus the totals each stage holds. */
export const getLeadsPipeline = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
  const base44 = context.getBase44();
  const page = await base44.entities.Lead.filter({}, { sort: "-updated_date", limit: 300 });
  const leads = page.items ?? [];

  return {
    leads: leads.map((lead) => ({
      id: lead.id,
      name: lead.name,
      channelUrl: lead.channelUrl ?? null,
      notes: lead.notes ?? "",
      status: lead.status ?? "TO_CONTACT",
      upfrontCash: Number(lead.upfrontCash) || 0,
      monthlyRecurring: Number(lead.monthlyRecurring) || 0,
      updatedAt: lead.updatedAt ?? null,
    })),
    stageTotals: buildStageTotals(leads),
  };
});

/**
 * Moving a lead is an operational action, so any signed-in team member may do it.
 * Only the stage and its timestamp change; the money on the lead is left alone.
 */
export const updateLeadStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1), status: z.enum(statuses) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const lead = await base44.entities.Lead.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!lead) {
      throw Object.assign(new Error("This lead no longer exists."), { status: 404 });
    }
    if ((lead.status ?? "TO_CONTACT") === data.status) {
      throw Object.assign(new Error("This lead is already at that stage."), { status: 400 });
    }
    return base44.asServiceRole.entities.Lead.update(lead.id, {
      status: data.status,
      updatedAt: new Date().toISOString(),
    });
  });