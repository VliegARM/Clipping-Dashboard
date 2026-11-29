import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";
import { DEMO_MODE } from "@/lib/demoMode";
import { DEMO_CLIENTS } from "@/lib/demoSeed";

/**
 * Writes the four fictional demo clients and their records.
 *
 * Refuses to run unless DEMO_MODE is switched on, so the private training app
 * never gets demo data mixed into real client records.
 */
export const seedDemoRecords = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can seed demo records."), { status: 403 });
    }
    if (!DEMO_MODE.enabled) {
      throw Object.assign(new Error("Demo mode is off, so no demo records are written."), {
        status: 400,
      });
    }

    const base44 = context.getBase44();
    const page = await base44.entities.Client.list({ limit: 300 });
    const existing = new Set((page.items ?? []).map((client) => client.name));
    const created = [];

    for (const demo of DEMO_CLIENTS) {
      if (existing.has(demo.name)) continue;
      const client = await base44.entities.Client.create({
        name: demo.name,
        planType: demo.planType,
        customPlanLabel: demo.customPlanLabel,
        setupFee: demo.setupFee,
        monthlyFee: demo.monthlyFee,
        startDate: demo.startDate,
        status: demo.status,
        channelSummary: demo.channelSummary,
        offers: demo.offers,
        discordServerName: demo.discordServerName,
      });

      await base44.entities.TeamMember.bulkCreate(
        demo.team.map((member) => ({ ...member, clientId: client.id, active: true })),
      );
      await base44.entities.Payment.bulkCreate(
        demo.payments.map((payment) => ({ ...payment, clientId: client.id })),
      );
      await base44.entities.AnalyticsSnapshot.bulkCreate(
        demo.snapshots.map((snapshot) => ({
          ...snapshot,
          clientId: client.id,
          source: "MANUAL",
        })),
      );
      await base44.entities.ClientProgress.create({
        clientId: client.id,
        stage: "EDITING_SHORT_FORM",
        source: "MANUAL",
        updatedAt: new Date().toISOString(),
      });

      created.push(demo.name);
    }

    return { created, skipped: DEMO_CLIENTS.length - created.length };
  });