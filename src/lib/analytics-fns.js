import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { londonToday } from "@/lib/money";
import { classifyVideoDuration } from "@/lib/videoClassification";
import {
  RANGE_OPTIONS,
  addDays,
  aggregateByDate,
  buildPortfolio,
  buildTrend,
  computeMetrics,
  dayKey,
  daysBetween,
  rangeFor,
} from "@/lib/analytics";

const RANGE_VALUES = RANGE_OPTIONS.map((option) => option.value);

const ownerOnly = (user, message) => {
  if (user?.role !== "admin") {
    throw Object.assign(new Error(message), { status: 403 });
  }
};

/** Whether the YouTube credential is set: asked of a backend function, never read here. */
async function secretPresence(base44) {
  const response = await base44.functions.invoke("integrationSecretStatus", {});
  return response?.data ?? { youtube: false, discord: false, notion: false };
}

/**
 * Everything the Analytics page shows, in one call: the client list for the
 * selector, the window, the metric cards, the four trend series and, for All
 * clients, the portfolio comparison.
 */
export const getAnalyticsOverview = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(
    z.object({
      mode: z.enum(["ALL", "CLIENT"]).optional(),
      clientId: z.string().max(80).optional(),
      range: z.enum(RANGE_VALUES).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const presence = await secretPresence(base44);

    const clientsPage = await base44.entities.Client.filter({}, { sort: "name", limit: 300 });
    const clients = clientsPage.items ?? [];
    const clientOptions = clients.map((client) => ({ value: client.id, label: client.name }));
    const knownClient = clients.find((client) => client.id === data.clientId) ?? null;
    const mode = data.mode === "CLIENT" && knownClient ? "CLIENT" : "ALL";
    const clientId = mode === "CLIENT" ? knownClient.id : null;

    const snapshotsPage = await base44.entities.AnalyticsSnapshot.filter(
      clientId ? { clientId } : {},
      { sort: "-date", limit: 1000 },
    );
    const snapshots = snapshotsPage.items ?? [];

    const newest = snapshots.reduce((max, row) => {
      const key = dayKey(row.date);
      return key && (!max || key > max) ? key : max;
    }, null);
    const oldest = snapshots.reduce((min, row) => {
      const key = dayKey(row.date);
      return key && (!min || key < min) ? key : min;
    }, null);

    const range = rangeFor(data.range ?? "90", newest);
    if (!range.days && newest && oldest) {
      // All time runs from the first snapshot on record to the newest one.
      range.start = oldest;
      range.days = daysBetween(oldest, newest) + 1;
    }

    const inWindow = (row) => {
      const key = dayKey(row.date);
      return Boolean(key && range.start && key >= range.start && key <= range.end);
    };
    const rows = snapshots.filter(inWindow);

    // The matching earlier window, so a total has something honest to compare with.
    const previousStart =
      range.value === "all" || !range.start || !range.days ? null : addDays(range.start, -range.days);
    const previousRows = previousStart
      ? snapshots.filter((row) => {
          const key = dayKey(row.date);
          return Boolean(key && key >= previousStart && key < range.start);
        })
      : [];

    const today = londonToday();

    return {
      mode,
      clientId,
      today,
      clientOptions,
      clientCount: clients.length,
      clientsWithChannels: clients.filter((client) => client.channelUrl).length,
      analysisAvailable: Boolean(presence.youtube),
      hasAnySnapshots: snapshots.length > 0,
      range,
      rangeOptions: RANGE_OPTIONS.map(({ value, label }) => ({ value, label })),
      metrics: computeMetrics({ rows, previousRows, mode }),
      trend: buildTrend(aggregateByDate(rows, mode)),
      portfolio: mode === "ALL" ? buildPortfolio({ clients, snapshots, today }) : [],
    };
  });

const DATE = /^\d{4}-\d{2}-\d{2}$/;

const manualSnapshotInput = z.object({
  clientId: z.string().min(1).max(80),
  date: z.string().regex(DATE, "Use a date in the form YYYY-MM-DD."),
  views: z.number().min(0).nullable().optional(),
  subscribers: z.number().min(0).nullable().optional(),
  watchHours: z.number().min(0).nullable().optional(),
  impressionsCTR: z.number().min(0).max(100).nullable().optional(),
  topVideos: z.string().max(20000).nullable().optional(),
});

/** The optional top-videos JSON: an array of objects, each with a title. */
function parseTopVideos(raw) {
  if (!raw || !raw.trim()) return { value: null };
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { error: "The top videos must be valid JSON." };
  }
  if (!Array.isArray(parsed)) return { error: "The top videos must be a JSON array." };
  if (parsed.length > 20) return { error: "List at most 20 top videos." };

  const rows = parsed.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    if (!title) return null;
    const views = Number(item.views);
    return {
      title: title.slice(0, 300),
      ...(typeof item.id === "string" && item.id.trim() ? { id: item.id.trim().slice(0, 60) } : {}),
      ...(Number.isFinite(views) && item.views !== null && item.views !== "" ? { views } : {}),
      ...(item.format === "LONG_FORM" || item.format === "SHORT_FORM" ? { format: item.format } : {}),
    };
  });
  if (rows.some((row) => row === null)) {
    return { error: "Each top video needs a title." };
  }
  return { value: JSON.stringify(rows) };
}

/**
 * A snapshot typed in by the owner. One record per client per day: a second entry
 * for the same date is refused rather than overwriting the first.
 */
export const createManualSnapshot = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(manualSnapshotInput)
  .handler(async ({ data, context }) => {
    ownerOnly(context.user, "Only the owner can add a snapshot by hand.");

    const base44 = context.getBase44();
    const client = await base44.entities.Client.get(data.clientId).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!client) {
      throw Object.assign(new Error("This client no longer exists."), { status: 404 });
    }

    const topVideos = parseTopVideos(data.topVideos);
    if (topVideos.error) {
      throw Object.assign(new Error(topVideos.error), { status: 400 });
    }

    const existing = await base44.entities.AnalyticsSnapshot.filter({
      clientId: client.id,
      date: data.date,
    });
    if ((existing.items ?? []).length > 0) {
      throw Object.assign(
        new Error(`A snapshot for ${client.name} on ${data.date} already exists.`),
        { status: 400 },
      );
    }

    // Only the fields that were filled in are written; nothing is stored as null.
    const payload = { clientId: client.id, date: data.date, source: "MANUAL" };
    for (const key of ["views", "subscribers", "watchHours", "impressionsCTR"]) {
      if (data[key] !== null && data[key] !== undefined) payload[key] = data[key];
    }
    if (topVideos.value) payload.topVideos = topVideos.value;

    return base44.asServiceRole.entities.AnalyticsSnapshot.create(payload);
  });

/**
 * The YouTube sync: owner only, and disconnected until the credential is set. The
 * channel read happens in the integrationSecureRun backend function; this handler
 * classifies every video by the four-minute rule and stores one dated snapshot.
 */
export const syncClientAnalytics = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ clientId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    ownerOnly(context.user, "Only the owner can run the YouTube sync.");

    const base44 = context.getBase44();
    const client = await base44.entities.Client.get(data.clientId).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!client) {
      throw Object.assign(new Error("This client no longer exists."), { status: 404 });
    }
    const presence = await secretPresence(base44);

    if (!client.channelUrl) {
      return {
        connected: Boolean(presence.youtube),
        stored: false,
        reason: "NO_CHANNEL_URL",
        message: "Add the client's channel link before running the sync.",
      };
    }

    if (!presence.youtube) {
      return {
        connected: false,
        stored: false,
        reason: "NOT_CONFIGURED",
        message: "This tool will be available once you connect your API key",
      };
    }

    const today = londonToday();
    const response = await base44.functions.invoke("integrationSecureRun", {
      action: "youtube-analytics",
      payload: { channelUrl: client.channelUrl, today },
    });
    const read = response?.data ?? {};
    if (!read.ok) {
      return {
        connected: true,
        stored: false,
        reason: read.reason ?? "SYNC_FAILED",
        message: read.message ?? "The channel could not be read.",
      };
    }

    const videos = (read.videos ?? []).map((video) => ({
      ...video,
      format: classifyVideoDuration(video.durationSeconds),
    }));
    const result = {
      ok: true,
      channel: read.channel ?? null,
      videos,
      basis: { views: "cumulative", subscribers: "cumulative", watchHours: null, impressionsCTR: null },
      snapshot: {
        date: today,
        views: read.totals?.views ?? null,
        subscribers: read.totals?.subscribers ?? null,
        topVideos: JSON.stringify({
          basis: "cumulative",
          channelId: read.channel?.id ?? null,
          videos,
        }),
      },
    };

    const existing = await base44.entities.AnalyticsSnapshot.filter({
      clientId: client.id,
      date: today,
    });
    if ((existing.items ?? []).length > 0) {
      return {
        connected: true,
        stored: false,
        reason: "DUPLICATE_DATE",
        message: `A snapshot for ${today} already exists for this client.`,
      };
    }

    const payload = { clientId: client.id, date: result.snapshot.date, source: "YOUTUBE_SYNC" };
    for (const key of ["views", "subscribers", "topVideos"]) {
      if (result.snapshot[key] !== null && result.snapshot[key] !== undefined) {
        payload[key] = result.snapshot[key];
      }
    }

    const snapshot = await base44.asServiceRole.entities.AnalyticsSnapshot.create(payload);

    return {
      connected: true,
      stored: true,
      reason: null,
      message: `Snapshot for ${today} stored.`,
      snapshot,
      channel: result.channel,
      videos: result.videos,
      basis: result.basis,
    };
  });