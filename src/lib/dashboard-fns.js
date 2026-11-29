import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";
import { computeMetrics, londonMonthKey, londonToday } from "@/lib/money";

const DAY = 86400000;

function daysBetween(value, today) {
  if (!value) return null;
  const from = Date.parse(`${String(value).slice(0, 10)}T00:00:00Z`);
  const to = Date.parse(`${today}T00:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return null;
  return Math.max(0, Math.round((to - from) / DAY));
}

/** Reminders start this many days before the 30-day mark. */
const REMINDER_START_DAY = 23;

/**
 * Clients near or past day 30 whose views have not increased since the engagement
 * started. These are prompts to review a channel before the 30-day commitment is
 * reached; they say nothing about the result of that review.
 */
function buildReminders({ active, snapshots, today }) {
  const byClient = new Map();
  for (const row of snapshots) {
    const list = byClient.get(row.clientId) ?? [];
    list.push(row);
    byClient.set(row.clientId, list);
  }

  return active
    .map((client) => {
      const day = daysBetween(client.startDate, today);
      if (day === null || day < REMINDER_START_DAY) return null;

      const start = String(client.startDate ?? "").slice(0, 10);
      const rows = (byClient.get(client.id) ?? []).filter(
        (row) => String(row.date ?? "").slice(0, 10) >= start,
      );
      const first = rows[0];
      const last = rows[rows.length - 1];
      const increase = first && last ? (Number(last.views) || 0) - (Number(first.views) || 0) : null;
      if (increase !== null && increase > 0) return null;

      return {
        clientId: client.id,
        name: client.name,
        day,
        daysLeft: 30 - day,
        snapshots: rows.length,
        viewsIncrease: increase,
        lastSnapshotDate: last?.date ?? null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.daysLeft - b.daysLeft || a.name.localeCompare(b.name));
}

/**
 * The dashboard in one call: the five headline numbers and one delivery row per
 * active client. Every value comes from Client, Payment and TeamMember records.
 * Delivery order puts the clients that need attention first: no stage recorded,
 * then unpublished work that has sat longest, then published.
 */
export const getDashboard = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
  const base44 = context.getBase44();
  const today = londonToday();
  const monthKey = londonMonthKey();

  const [clientsPage, paymentsPage, teamPage] = await Promise.all([
    base44.entities.Client.filter({}, { sort: "name", limit: 300 }),
    base44.entities.Payment.filter({}, { sort: "-dueDate", limit: 500 }),
    base44.entities.TeamMember.filter({}, { sort: "name", limit: 500 }),
  ]);

  const clients = clientsPage.items ?? [];
  const payments = paymentsPage.items ?? [];
  const teamMembers = teamPage.items ?? [];
  const metrics = computeMetrics({ clients, payments, teamMembers, monthKey, today });

  const active = clients.filter((client) => client.status !== "CHURNED");
  const progress = active.length
    ? await base44.entities.ClientProgress.filter(
        { clientId: { $in: active.map((client) => client.id) } },
        { sort: "-updated_date", limit: 500 },
      )
    : { items: [] };

  const [objectivesPage, snapshotsPage] = await Promise.all([
    base44.entities.Objective.filter({}, { sort: "-created_date", limit: 60 }),
    active.length
      ? base44.entities.AnalyticsSnapshot.filter(
          { clientId: { $in: active.map((client) => client.id) } },
          { sort: "date", limit: 500 },
        )
      : Promise.resolve({ items: [] }),
  ]);
  const objectives = objectivesPage.items ?? [];

  // Progress rows come newest first, so the first row for a client is its latest stage.
  const latestStage = {};
  for (const row of progress.items ?? []) {
    if (!latestStage[row.clientId]) latestStage[row.clientId] = row;
  }

  const delivery = active
    .map((client) => {
      const stage = latestStage[client.id] ?? null;
      return {
        clientId: client.id,
        name: client.name,
        thumbnail: client.channelThumbnail ?? null,
        stage: stage?.stage ?? null,
        source: stage?.source ?? null,
        updatedAt: stage?.updatedAt ?? null,
        daysSinceUpdate: stage?.updatedAt ? daysBetween(stage.updatedAt, today) : null,
        daysSinceStart: daysBetween(client.startDate, today),
        attention: stage === null ? 0 : stage.stage === "PUBLISHED" ? 2 : 1,
      };
    })
    .sort(
      (a, b) =>
        a.attention - b.attention ||
        (b.daysSinceUpdate ?? 9999) - (a.daysSinceUpdate ?? 9999) ||
        a.name.localeCompare(b.name),
    );

  return {
    today,
    monthKey,
    metrics: {
      mrr: metrics.mrr,
      activeClients: active.length,
      collectedThisMonth: metrics.setupRevenueThisMonth + metrics.monthlyCollectedThisMonth,
      outstanding: metrics.outstanding,
      overdueAmount: metrics.overdueAmount,
      overdueCount: metrics.overdueCount,
      grossMargin: metrics.grossMargin,
      grossMarginPercent: metrics.grossMarginPercent,
      clientsMissingFee: metrics.clientsMissingFee,
    },
    delivery,
    objectives,
    objectiveCounts: {
      open: objectives.filter((objective) => objective.status !== "DONE").length,
      done: objectives.filter((objective) => objective.status === "DONE").length,
    },
    reminders: buildReminders({ active, snapshots: snapshotsPage.items ?? [], today }),
  };
});