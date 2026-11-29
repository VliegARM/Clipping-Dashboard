import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { runChannelAnalysis } from "@/lib/analysis.server";
import {
  buildBreakdown,
  buildChartData,
  buildClientWarnings,
  buildMonthOptions,
  computeMetrics,
  filterPaymentRows,
  londonMonthKey,
  londonToday,
} from "@/lib/money";

const planTypeSchema = z.enum(["TEAM_ONLY", "PERSONAL_INVOLVED", "CUSTOM"]);

const stageSchema = z.enum([
  "WAITING_FOR_FOOTAGE",
  "FILMING",
  "EDITING_SHORT_FORM",
  "EDITING_LONG_FORM",
  "DESIGNING_THUMBNAIL",
  "IN_REVIEW",
  "UPLOADING",
  "PUBLISHED",
]);

const clientInput = z.object({
  name: z.string().trim().min(1).max(120),
  channelUrl: z.string().trim().max(300).optional(),
  planType: planTypeSchema,
  customPlanLabel: z.string().trim().max(120).optional(),
  setupFee: z.number().min(0).optional(),
  monthlyFee: z.number().min(0).optional(),
  startDate: z.string().max(30).optional(),
  notes: z.string().max(5000).optional(),
});

/** The clients index: filtered on the server, each client carrying its latest stage. */
export const listClients = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(
    z.object({
      search: z.string().max(120).optional(),
      status: z.enum(["ACTIVE", "CHURNED"]).optional(),
      planType: planTypeSchema.optional(),
      stage: stageSchema.optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const query = {};
    if (data.status) query.status = data.status;
    if (data.planType) query.planType = data.planType;
    const search = (data.search ?? "").trim();
    if (search) query.name = { $regex: search, $options: "i" };

    const page = await base44.entities.Client.filter(query, { sort: "name", limit: 200 });
    const clients = page.items ?? [];

    // Latest stage per client: progress rows come newest first, so the first row wins.
    const latestStage = {};
    if (clients.length > 0) {
      const progress = await base44.entities.ClientProgress.filter(
        { clientId: { $in: clients.map((client) => client.id) } },
        { sort: "-updated_date", limit: 500 },
      );
      for (const row of progress.items ?? []) {
        if (!latestStage[row.clientId]) latestStage[row.clientId] = row.stage;
      }
    }

    const rows = clients.map((client) => ({
      ...client,
      latestStage: latestStage[client.id] ?? null,
    }));

    return { clients: data.stage ? rows.filter((row) => row.latestStage === data.stage) : rows };
  });

export const getClient = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const client = await base44.entities.Client.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!client) return null;

    // Everything the detail page shows comes from the related records themselves.
    const [progress, teamMembers, payments, snapshots] = await Promise.all([
      base44.entities.ClientProgress.filter({ clientId: client.id }, { sort: "-updated_date", limit: 50 }),
      base44.entities.TeamMember.filter({ clientId: client.id }, { sort: "name", limit: 50 }),
      base44.entities.Payment.filter({ clientId: client.id }, { sort: "-dueDate", limit: 100 }),
      base44.entities.AnalyticsSnapshot.filter({ clientId: client.id }, { sort: "-date", limit: 1 }),
    ]);

    return {
      client,
      progress: progress.items ?? [],
      teamMembers: teamMembers.items ?? [],
      payments: payments.items ?? [],
      latestSnapshot: snapshots.items?.[0] ?? null,
    };
  });

/**
 * Creates the client, then its first production stage. If the stage cannot be
 * written the client is removed again, so a failed add never leaves half a record.
 */
export const createClient = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(clientInput)
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can add a client."), { status: 403 });
    }
    const base44 = context.getBase44();
    const client = await base44.entities.Client.create({ ...data, status: "ACTIVE" });
    try {
      await base44.entities.ClientProgress.create({
        clientId: client.id,
        stage: "WAITING_FOR_FOOTAGE",
        source: "MANUAL",
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      await base44.entities.Client.delete(client.id).catch(() => {});
      throw error;
    }
    return client;
  });

export const updateClient = createServerFn({ method: "POST" })
  .validator(clientInput.partial().extend({ id: z.string().min(1) }))
  .handler(({ data: { id, ...patch }, context }) => context.getBase44().entities.Client.update(id, patch));

/** Whether channel analysis can run: it needs the YouTube credential to be set. */
export const getAnalysisAvailability = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const response = await context.getBase44().functions.invoke("integrationSecretStatus", {});
    return { available: Boolean(response?.data?.youtube) };
  });

/**
 * Moves the client to a stage by adding a new progress record, so every earlier
 * stage stays on record. Owners and team members may both record a move.
 */
export const moveClientStage = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      clientId: z.string().min(1),
      stage: stageSchema,
      note: z.string().trim().max(500).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const latest = await base44.entities.ClientProgress.filter(
      { clientId: data.clientId },
      { sort: "-updated_date", limit: 1 },
    );
    if (latest.items?.[0]?.stage === data.stage) {
      throw Object.assign(new Error("This client is already at that stage."), { status: 400 });
    }
    return base44.entities.ClientProgress.create({
      clientId: data.clientId,
      stage: data.stage,
      source: "MANUAL",
      notes: data.note || undefined,
      updatedAt: new Date().toISOString(),
    });
  });

/**
 * The analyzeYouTubeChannel backend function: owner only, and it always asks
 * YouTube for the latest uploads rather than returning anything cached.
 */
export const analyzeYouTubeChannel = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      clientId: z.string().min(1),
      channelUrl: z.string().trim().max(300).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can refresh the channel analysis."), { status: 403 });
    }
    const base44 = context.getBase44();
    const client = await base44.entities.Client.get(data.clientId);
    const channelUrl = data.channelUrl || client?.channelUrl;
    if (!channelUrl) {
      return {
        connected: false,
        reason: "NO_CHANNEL_URL",
        message: "Add the client's channel link before running the analysis.",
      };
    }
    return runChannelAnalysis({ channelUrl, base44 });
  });

const analysisSchema = z.object({
  channelSummary: z.string().max(4000),
  offers: z.string().max(4000),
  contentStrategy: z
    .array(
      z.object({
        change: z.string().max(300),
        to: z.string().max(300),
        reasoning: z.string().max(2000),
      }),
    )
    .max(12),
  growthOpportunities: z.array(z.string().max(300)).max(12),
  thumbnail: z.string().max(600).nullable().optional(),
  source: z.object({
    provider: z.string().max(60),
    channelUrl: z.string().max(300),
    channelId: z.string().max(80).optional(),
    fetchedAt: z.string().max(40),
    uploads: z
      .array(
        z.object({
          id: z.string().max(60),
          title: z.string().max(400),
          publishedAt: z.string().max(40).nullable(),
          durationSeconds: z.number().nullable(),
          format: z.enum(["LONG_FORM", "SHORT_FORM"]).nullable(),
        }),
      )
      .max(20),
  }),
});

/** Replaces the strategy fields with a confirmed analysis result. */
export const applyChannelAnalysis = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ clientId: z.string().min(1), analysis: analysisSchema }))
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can replace the strategy."), { status: 403 });
    }
    const base44 = context.getBase44();
    const client = await base44.entities.Client.get(data.clientId);
    if (!client) {
      throw Object.assign(new Error("This client no longer exists."), { status: 404 });
    }

    const patch = {
      channelSummary: data.analysis.channelSummary,
      offers: data.analysis.offers,
      contentStrategy: JSON.stringify({
        bullets: data.analysis.contentStrategy,
        growthOpportunities: data.analysis.growthOpportunities,
        source: data.analysis.source,
      }),
    };
    if (!client.channelThumbnail && data.analysis.thumbnail) {
      patch.channelThumbnail = data.analysis.thumbnail;
    }
    return base44.entities.Client.update(client.id, patch);
  });

/**
 * The Money page in one call: metrics and the MRR breakdown from Client,
 * Payment and TeamMember records, plus the filtered payment table.
 */
export const getMoneyOverview = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(
    z.object({
      month: z.string().max(7).optional(),
      status: z.enum(["PENDING", "PAID", "OVERDUE"]).optional(),
      clientId: z.string().max(60).optional(),
      type: z.enum(["SETUP", "MONTHLY"]).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const [clientsPage, paymentsPage, teamPage] = await Promise.all([
      base44.entities.Client.filter({}, { sort: "name", limit: 300 }),
      base44.entities.Payment.filter({}, { sort: "-dueDate", limit: 500 }),
      base44.entities.TeamMember.filter({}, { sort: "name", limit: 500 }),
    ]);

    const clients = clientsPage.items ?? [];
    const payments = paymentsPage.items ?? [];
    const teamMembers = teamPage.items ?? [];
    const monthKey = londonMonthKey();
    const today = londonToday();
    const breakdown = buildBreakdown({ clients, payments, teamMembers, today });
    const clientsById = new Map(clients.map((client) => [client.id, client]));

    return {
      today,
      monthKey,
      metrics: computeMetrics({ clients, payments, teamMembers, monthKey, today }),
      breakdown: breakdown.rows,
      totals: breakdown.totals,
      charts: buildChartData({ clients, payments, teamMembers, monthKey }),
      warnings: buildClientWarnings({ clients, payments, monthKey }),
      counts: {
        activeClients: clients.filter((client) => client.status !== "CHURNED").length,
        payments: payments.length,
      },
      rows: filterPaymentRows({
        payments,
        clientsById,
        today,
        filters: {
          month: data.month ?? "ALL",
          status: data.status ?? "ALL",
          clientId: data.clientId ?? "ALL",
          type: data.type ?? "ALL",
        },
      }),
      monthOptions: buildMonthOptions(payments),
      clientOptions: clients.map((client) => ({ value: client.id, label: client.name })),
      hasAnyPayments: payments.length > 0,
    };
  });

/**
 * Marks a payment paid. This is the only field change the action may make, and it
 * edits the one Payment record, so Money, Calendar and the dashboard all read the
 * same result. Owners and team members may record a payment.
 */
export const markPaymentPaid = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const payment = await base44.entities.Payment.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!payment) {
      throw Object.assign(new Error("This payment no longer exists."), { status: 404 });
    }
    if (payment.status === "PAID") {
      throw Object.assign(new Error("This payment is already marked as paid."), { status: 400 });
    }
    // Service role so the write is limited to status and paidDate, whatever the
    // caller may edit on a Payment record directly.
    return base44.asServiceRole.entities.Payment.update(payment.id, {
      status: "PAID",
      paidDate: londonToday(),
    });
  });

/** Reopening is the owner's correction: back to pending, paid date cleared. */
export const reopenPayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can reopen a payment."), { status: 403 });
    }
    const base44 = context.getBase44();
    const payment = await base44.entities.Payment.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!payment) {
      throw Object.assign(new Error("This payment no longer exists."), { status: 404 });
    }
    if (payment.status !== "PAID") {
      throw Object.assign(new Error("This payment is not marked as paid."), { status: 400 });
    }
    return base44.asServiceRole.entities.Payment.update(payment.id, {
      status: "PENDING",
      paidDate: null,
    });
  });