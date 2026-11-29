import { classifyVideoDuration } from "./videoClassification";

/**
 * The analyzeYouTubeChannel contract.
 *
 * Input:  a channel URL. It is validated before anything else happens.
 * Output: channelSummary, offers, contentStrategy (one change → target → reasoning
 *         per row), growthOpportunities, the channel thumbnail, and the source
 *         timestamps of the uploads the result was built from.
 *
 * The credential lives in Base44 Secrets and is read only inside the app's
 * integrationSecureRun backend function. With no key that function answers
 * "not configured", so no request is made and nothing here ever sees a secret.
 */

const CHANNEL_URL = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\//i;

/** Accepts /channel/UC…, /@handle, /user/name and legacy /c/name links. */
export function parseChannelUrl(raw) {
  const value = String(raw ?? "").trim();
  if (!value) return { ok: false, error: "A channel URL is required." };
  if (!CHANNEL_URL.test(value)) {
    return { ok: false, error: "Use a full YouTube channel link, starting with https://" };
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: "That link could not be read." };
  }

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0] === "channel" && segments[1]?.startsWith("UC")) {
    return { ok: true, url: value, channelId: segments[1] };
  }
  if (segments[0]?.startsWith("@")) return { ok: true, url: value, handle: segments[0] };
  if (segments[0] === "user" && segments[1]) return { ok: true, url: value, username: segments[1] };
  if (segments[0] === "c" && segments[1]) return { ok: true, url: value, handle: `@${segments[1]}` };

  return {
    ok: false,
    error: "Use a channel link such as https://youtube.com/@handle or /channel/UC…",
  };
}

/** PT1H2M3S → 3723. Returns null when the duration is missing or malformed. */
export function isoDurationToSeconds(iso) {
  const match = /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(String(iso ?? ""));
  if (!match) return null;
  const [, days, hours, minutes, seconds] = match;
  return (
    Number(days ?? 0) * 86400 +
    Number(hours ?? 0) * 3600 +
    Number(minutes ?? 0) * 60 +
    Number(seconds ?? 0)
  );
}

/** Every upload goes through the shared four-minute rule. */
export function classifyUploads(uploads) {
  return uploads.map((upload) => {
    const durationSeconds = upload.durationSeconds ?? null;
    return {
      id: upload.id,
      title: upload.title,
      publishedAt: upload.publishedAt,
      durationSeconds,
      format: classifyVideoDuration(durationSeconds),
    };
  });
}

const ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    channelSummary: { type: "string" },
    offers: { type: "string" },
    contentStrategy: {
      type: "array",
      items: {
        type: "object",
        properties: {
          change: { type: "string" },
          to: { type: "string" },
          reasoning: { type: "string" },
        },
        required: ["change", "to", "reasoning"],
      },
    },
    growthOpportunities: { type: "array", items: { type: "string" } },
  },
  required: ["channelSummary", "offers", "contentStrategy", "growthOpportunities"],
};

function buildPrompt({ channel, classified }) {
  const uploads = classified
    .map(
      (upload) =>
        `- ${upload.title} | ${upload.format ?? "unknown length"} | ${upload.durationSeconds ?? "?"}s | published ${upload.publishedAt ?? "unknown"}`,
    )
    .join("\n");

  return [
    "You are a YouTube growth strategist for a content agency that runs channels for personal brands.",
    `Channel: ${channel.title ?? "unknown"}.`,
    `Channel description: ${String(channel.description ?? "").slice(0, 1200) || "none"}.`,
    "Most recent uploads, newest first:",
    uploads || "- no uploads found",
    "",
    "Return JSON with:",
    "1. channelSummary: two sentences on what the channel is about and who it is for.",
    "2. offers: what the creator appears to sell or promote, or 'unclear' when nothing is visible.",
    "3. contentStrategy: 3 to 6 rows. Each row has change (the one thing to change, as a short imperative sentence), to (what to change it to, concrete), and reasoning (two or three sentences explaining why, grounded in the uploads above).",
    "4. growthOpportunities: 2 to 4 short opportunities, each one sentence.",
    "Be specific to the uploads listed. Never invent metrics you were not given.",
  ].join("\n");
}

/**
 * Runs the analysis. Without the secret it returns the disconnected shape and
 * makes no request at all, so the UI can show setup guidance instead.
 */
export async function runChannelAnalysis({ channelUrl, base44 }) {
  const parsed = parseChannelUrl(channelUrl);
  if (!parsed.ok) return { connected: false, reason: "INVALID_URL", message: parsed.error };

  const response = await base44.functions.invoke("integrationSecureRun", {
    action: "youtube-channel",
    payload: { channelUrl },
  });
  const read = response?.data ?? {};
  if (!read.connected) {
    return {
      connected: false,
      reason: read.reason ?? "NOT_CONFIGURED",
      message: read.message ?? "This tool will be available once you connect your API key",
    };
  }

  const channel = read.channel ?? {};
  const classified = classifyUploads(read.uploads ?? []);

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: buildPrompt({ channel, classified }),
    response_json_schema: ANALYSIS_SCHEMA,
  });

  const bullets = Array.isArray(result?.contentStrategy) ? result.contentStrategy : [];
  const growth = Array.isArray(result?.growthOpportunities) ? result.growthOpportunities : [];

  return {
    connected: true,
    channelSummary: String(result?.channelSummary ?? "").trim(),
    offers: String(result?.offers ?? "").trim(),
    contentStrategy: bullets
      .map((row) => ({
        change: String(row?.change ?? "").trim(),
        to: String(row?.to ?? "").trim(),
        reasoning: String(row?.reasoning ?? "").trim(),
      }))
      .filter((row) => row.change),
    growthOpportunities: growth.map((item) => String(item).trim()).filter(Boolean),
    thumbnail: channel.thumbnail ?? null,
    source: {
      provider: "youtube_data_api",
      channelUrl: parsed.url,
      channelId: channel.id ?? null,
      fetchedAt: new Date().toISOString(),
      uploads: classified,
    },
  };
}