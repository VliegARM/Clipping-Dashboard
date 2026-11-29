/**
 * Analytics helpers. Day keys are UTC "YYYY-MM-DD" strings so the server and the
 * browser agree, the trend axis is a continuous run of days with explicit holes,
 * and a change stays unavailable when there is nothing earlier to compare with.
 */

const DAY_MS = 86400000;
const COUNT = new Intl.NumberFormat("en-GB");
const COMPACT = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });
const ONE_DECIMAL = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

export const RANGE_OPTIONS = [
  { value: "30", label: "Last 30 days", days: 30 },
  { value: "90", label: "Last 90 days", days: 90 },
  { value: "365", label: "Last 12 months", days: 365 },
  { value: "all", label: "All time", days: null },
];

export function dayKey(value) {
  if (!value) return null;
  const key = String(value).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(key) ? key : null;
}

function toTime(key) {
  return Date.parse(`${key}T00:00:00Z`);
}

export function addDays(key, days) {
  return new Date(toTime(key) + days * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(startKey, endKey) {
  return Math.round((toTime(endKey) - toTime(startKey)) / DAY_MS);
}

/** The window the charts cover, ending on the newest snapshot on record. */
export function rangeFor(value, endKey) {
  const option = RANGE_OPTIONS.find((item) => item.value === value) ?? RANGE_OPTIONS[1];
  const base = { value: option.value, label: option.label, days: option.days, start: null, end: endKey ?? null };
  if (!endKey) return base;
  if (!option.days) return base;
  return { ...base, start: addDays(endKey, -(option.days - 1)) };
}

function numeric(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function sumOf(rows, key) {
  const values = rows.map((row) => numeric(row[key])).filter((value) => value !== null);
  return values.length > 0 ? values.reduce((total, value) => total + value, 0) : null;
}

/** A combined CTR weighs each snapshot by its views, so a quiet day cannot skew it. */
function weightedCtr(rows) {
  const entries = rows
    .map((row) => ({ ctr: numeric(row.impressionsCTR), views: numeric(row.views) }))
    .filter((entry) => entry.ctr !== null);
  if (entries.length === 0) return null;
  const views = entries.reduce((total, entry) => total + (entry.views ?? 0), 0);
  if (views > 0) {
    return entries.reduce((total, entry) => total + entry.ctr * (entry.views ?? 0), 0) / views;
  }
  return entries.reduce((total, entry) => total + entry.ctr, 0) / entries.length;
}

function diff(current, previous) {
  if (current === null || previous === null) return null;
  return current - previous;
}

/** One row per snapshot day: the client's own row, or every client added together. */
export function aggregateByDate(rows, mode) {
  const grouped = new Map();
  for (const row of rows) {
    const key = dayKey(row.date);
    if (!key) continue;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(row);
  }

  return [...grouped.keys()].sort().map((date) => {
    const group = grouped.get(date);
    if (mode === "CLIENT") {
      const row = group[group.length - 1];
      return {
        date,
        views: numeric(row.views),
        subscribers: numeric(row.subscribers),
        watchHours: numeric(row.watchHours),
        ctr: numeric(row.impressionsCTR),
      };
    }
    return {
      date,
      views: sumOf(group, "views"),
      subscribers: sumOf(group, "subscribers"),
      watchHours: sumOf(group, "watchHours"),
      ctr: weightedCtr(group),
    };
  });
}

/**
 * The chart series: every day from the first to the last snapshot, with null on
 * days that have no snapshot so the line breaks instead of joining across them.
 */
export function buildTrend(aggregated) {
  if (aggregated.length === 0) {
    return { points: [], gapDays: 0, gapRuns: 0, snapshotDays: 0, first: null, last: null };
  }

  const byDate = new Map(aggregated.map((row) => [row.date, row]));
  const first = aggregated[0].date;
  const last = aggregated[aggregated.length - 1].date;
  const points = [];
  let gapDays = 0;
  let gapRuns = 0;
  let insideGap = false;

  for (let cursor = first; cursor <= last; cursor = addDays(cursor, 1)) {
    const row = byDate.get(cursor);
    if (row) {
      insideGap = false;
      points.push(row);
      continue;
    }
    gapDays += 1;
    if (!insideGap) {
      gapRuns += 1;
      insideGap = true;
    }
    points.push({ date: cursor, views: null, subscribers: null, watchHours: null, ctr: null });
  }

  return { points, gapDays, gapRuns, snapshotDays: aggregated.length, first, last };
}

/**
 * The cards. Totals cover the selected window; subscribers and CTR come from the
 * newest snapshot. Every change compares with the matching earlier period, and is
 * null (shown as unavailable) when that period has no data.
 */
export function computeMetrics({ rows, previousRows, mode }) {
  const sorted = [...rows].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const latest = sorted[sorted.length - 1] ?? null;

  const views = sumOf(rows, "views");
  const watchHours = sumOf(rows, "watchHours");
  const previousViews = sumOf(previousRows, "views");
  const previousHours = sumOf(previousRows, "watchHours");

  if (mode === "CLIENT") {
    const previous = sorted[sorted.length - 2] ?? null;
    const subscribers = numeric(latest?.subscribers);
    const ctr = numeric(latest?.impressionsCTR);
    return {
      snapshotDate: latest ? dayKey(latest.date) : null,
      previousDate: previous ? dayKey(previous.date) : null,
      snapshotCount: rows.length,
      clientCount: rows.length > 0 ? 1 : 0,
      subscribers: { value: subscribers, change: diff(subscribers, numeric(previous?.subscribers)) },
      views: { value: views, change: diff(views, previousViews) },
      watchHours: { value: watchHours, change: diff(watchHours, previousHours) },
      ctr: { value: ctr, change: diff(ctr, numeric(previous?.impressionsCTR)) },
    };
  }

  // All clients: the newest snapshot of each client, added together.
  const byClient = new Map();
  for (const row of sorted) {
    const id = row.clientId ?? "unknown";
    if (!byClient.has(id)) byClient.set(id, []);
    byClient.get(id).push(row);
  }

  let subscribers = null;
  let subscriberChange = null;
  const newestRows = [];
  const earlierRows = [];
  for (const clientRows of byClient.values()) {
    const newest = clientRows[clientRows.length - 1];
    const before = clientRows[clientRows.length - 2] ?? null;
    newestRows.push(newest);
    if (before) earlierRows.push(before);

    const value = numeric(newest.subscribers);
    if (value !== null) subscribers = (subscribers ?? 0) + value;
    const previousValue = numeric(before?.subscribers);
    if (value !== null && previousValue !== null) {
      subscriberChange = (subscriberChange ?? 0) + (value - previousValue);
    }
  }

  const ctr = weightedCtr(newestRows);
  const previousCtr = weightedCtr(earlierRows);

  return {
    snapshotDate: latest ? dayKey(latest.date) : null,
    previousDate: earlierRows.length > 0 ? dayKey(earlierRows.map((row) => row.date).sort().at(-1)) : null,
    snapshotCount: rows.length,
    clientCount: byClient.size,
    subscribers: { value: subscribers, change: subscriberChange },
    views: { value: views, change: diff(views, previousViews) },
    watchHours: { value: watchHours, change: diff(watchHours, previousHours) },
    ctr: { value: ctr, change: diff(ctr, previousCtr) },
  };
}

/** A snapshot older than this many days is flagged stale in the comparison. */
export const STALE_AFTER_DAYS = 2;

/**
 * The All clients comparison: each active client's newest snapshot, with its
 * growth since that client's own previous snapshot. A client with no snapshot is
 * still listed, with nulls, so it can never be read as zero.
 */
export function buildPortfolio({ clients, snapshots, today }) {
  const byClient = new Map();
  for (const snapshot of snapshots) {
    if (!snapshot.clientId) continue;
    if (!byClient.has(snapshot.clientId)) byClient.set(snapshot.clientId, []);
    byClient.get(snapshot.clientId).push(snapshot);
  }

  return clients
    .filter((client) => client.status !== "CHURNED")
    .map((client) => {
      const rows = (byClient.get(client.id) ?? []).sort((a, b) =>
        String(dayKey(b.date) ?? "").localeCompare(String(dayKey(a.date) ?? "")),
      );
      const latest = rows[0] ?? null;
      const previous = rows[1] ?? null;
      const snapshotDate = latest ? dayKey(latest.date) : null;
      const daysOld = snapshotDate && today ? daysBetween(snapshotDate, today) : null;
      const views = numeric(latest?.views);
      const previousViews = numeric(previous?.views);
      const growth =
        views !== null && previousViews !== null && previousViews > 0
          ? ((views - previousViews) / previousViews) * 100
          : null;

      return {
        clientId: client.id,
        name: client.name,
        snapshotDate,
        previousDate: previous ? dayKey(previous.date) : null,
        daysOld,
        stale: daysOld !== null && daysOld > STALE_AFTER_DAYS,
        hasSnapshot: Boolean(latest),
        source: latest?.source ?? "MANUAL",
        subscribers: numeric(latest?.subscribers),
        views,
        watchHours: numeric(latest?.watchHours),
        ctr: numeric(latest?.impressionsCTR),
        growth,
      };
    });
}

export const formatCount = (value) => (value === null || value === undefined ? "—" : COUNT.format(value));

export const formatCompact = (value) =>
  value === null || value === undefined ? "—" : COMPACT.format(value);

export const formatHours = (value) =>
  value === null || value === undefined ? "—" : ONE_DECIMAL.format(value);

export const formatCtr = (value) =>
  value === null || value === undefined ? "—" : `${ONE_DECIMAL.format(value)}%`;

/** "+120", "−0.4 pp", or null when there is nothing to compare with. */
export function formatChange(value, { suffix = "", decimals = 0 } = {}) {
  if (value === null || value === undefined) return null;
  const formatter = decimals > 0 ? ONE_DECIMAL : COUNT;
  if (value === 0) return `0${suffix}`;
  return `${value > 0 ? "+" : "−"}${formatter.format(Math.abs(value))}${suffix}`;
}