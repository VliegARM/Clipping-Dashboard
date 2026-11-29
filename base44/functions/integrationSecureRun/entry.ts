import { createClientFromRequest } from "npm:@base44/sdk";
import { secrets } from "base44:runtime";

/**
 * The only place this app reads a third-party credential. Every action runs for a
 * signed-in app user and returns data or messages only: a secret is never returned,
 * logged or echoed back.
 *
 * Actions:
 *   probe             — one live read-only check for an integration
 *   youtube-channel   — a channel plus its newest uploads, for the channel analysis
 *   youtube-analytics — a channel's cumulative counters plus its newest uploads
 *   discord-stage-run — reads the production servers and records detected stages
 */
const SECRET_NAMES = {
  youtube: "YOUTUBE_API_KEY",
  discord: "DISCORD_BOT_TOKEN",
  notion: "NOTION_API_KEY",
};

const CHANNEL_URL = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\//i;
const MAX_UPLOADS = 12;
const MAX_VIDEOS = 10;
const DISCORD_API = "https://discord.com/api/v10";
const TEXT_CHANNEL = 0;

const STAGES = [
  "WAITING_FOR_FOOTAGE",
  "FILMING",
  "EDITING_SHORT_FORM",
  "EDITING_LONG_FORM",
  "DESIGNING_THUMBNAIL",
  "IN_REVIEW",
  "UPLOADING",
  "PUBLISHED",
];
const DETECTION_SETTING_KEY = "discord_stage_detection";
const DETECTION_LIMITS = { messagesPerChannel: 20, channelsPerServer: 3, serversPerRun: 50 };

function secret(name) {
  const value = secrets.get(name);
  return value ? String(value) : null;
}

function parseChannelUrl(raw) {
  const value = String(raw ?? "").trim();
  if (!value || !CHANNEL_URL.test(value)) return { ok: false, error: "Use a full YouTube channel link." };
  let url;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: "That link could not be read." };
  }
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0] === "channel" && segments[1]?.startsWith("UC")) {
    return { ok: true, url: value, lookup: { id: segments[1] } };
  }
  if (segments[0]?.startsWith("@")) return { ok: true, url: value, lookup: { forHandle: segments[0] } };
  if (segments[0] === "user" && segments[1]) return { ok: true, url: value, lookup: { forUsername: segments[1] } };
  if (segments[0] === "c" && segments[1]) return { ok: true, url: value, lookup: { forHandle: `@${segments[1]}` } };
  return { ok: false, error: "Use a channel link such as https://youtube.com/@handle or /channel/UC…" };
}

function isoDurationToSeconds(iso) {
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

function numberOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

async function youtube(resource, params, apiKey) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
  Object.entries({ ...params, key: apiKey }).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error(`YouTube request failed (${response.status}).`);
  return response.json();
}

async function newestUploads(channel, apiKey, max) {
  const playlistId = channel.contentDetails?.relatedPlaylists?.uploads;
  if (!playlistId) return [];

  const playlist = await youtube(
    "playlistItems",
    { part: "contentDetails", playlistId, maxResults: max },
    apiKey,
  );
  const ids = (playlist.items ?? []).map((item) => item.contentDetails?.videoId).filter(Boolean);
  if (ids.length === 0) return [];

  const videos = await youtube(
    "videos",
    { part: "snippet,contentDetails,statistics", id: ids.join(","), maxResults: max },
    apiKey,
  );
  const byId = new Map((videos.items ?? []).map((video) => [video.id, video]));

  return ids
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((video) => ({
      id: video.id,
      title: video.snippet?.title ?? "Untitled",
      publishedAt: video.snippet?.publishedAt ?? null,
      durationSeconds: isoDurationToSeconds(video.contentDetails?.duration),
      views: numberOrNull(video.statistics?.viewCount),
    }));
}

async function readChannel(channelUrl, apiKey, parts) {
  const parsed = parseChannelUrl(channelUrl);
  if (!parsed.ok) return { ok: false, reason: "INVALID_URL", message: parsed.error };

  const data = await youtube("channels", { ...parsed.lookup, part: parts }, apiKey);
  const channel = data?.items?.[0];
  if (!channel) {
    return { ok: false, reason: "CHANNEL_NOT_FOUND", message: "That channel could not be found." };
  }
  return { ok: true, parsed, channel };
}

async function discordGet(path, token) {
  const response = await fetch(`${DISCORD_API}${path}`, {
    headers: { Authorization: `Bot ${token}` },
  });
  if (!response.ok) {
    throw Object.assign(new Error(`Discord answered ${response.status}.`), { status: response.status });
  }
  return response.json();
}

function normalise(value) {
  return String(value ?? "").trim().toLowerCase();
}

/** Recent message text per channel, used only to ask the model. Never logged. */
async function recentTranscript(guildId, token) {
  const channels = await discordGet(`/guilds/${guildId}/channels`, token);
  const textChannels = (channels ?? [])
    .filter((channel) => channel.type === TEXT_CHANNEL)
    .slice(0, DETECTION_LIMITS.channelsPerServer);

  const lines = [];
  for (const channel of textChannels) {
    const messages = await discordGet(
      `/channels/${channel.id}/messages?limit=${DETECTION_LIMITS.messagesPerChannel}`,
      token,
    );
    for (const message of (messages ?? []).reverse()) {
      if (!message.content) continue;
      lines.push(`${message.author?.username ?? "member"}: ${message.content}`);
    }
  }
  return lines.join("\n").slice(0, 6000);
}

async function detectStage({ guild, client, token, base44 }) {
  const transcript = await recentTranscript(guild.id, token);
  if (!transcript) return null;

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: [
      "You read recent messages from an agency production Discord server and decide where the client's current piece of work sits.",
      `Client: ${client.name}`,
      `Channel summary: ${client.channelSummary || "not recorded"}`,
      `Allowed stages: ${STAGES.join(", ")}`,
      "Return the single stage the messages support, plus one short sentence of reasoning.",
      "",
      transcript,
    ].join("\n"),
    response_json_schema: {
      type: "object",
      properties: {
        stage: { type: "string", enum: STAGES },
        reasoning: { type: "string" },
      },
      required: ["stage", "reasoning"],
    },
  });

  const stage = result?.stage;
  if (!STAGES.includes(stage)) return null;
  return { stage, reasoning: String(result?.reasoning ?? "").slice(0, 400) };
}

async function discordStageRun(base44) {
  const setting = await base44.entities.AppSetting.filter(
    { key: DETECTION_SETTING_KEY },
    { limit: 1 },
  );
  let enabled = false;
  try {
    enabled = Boolean(JSON.parse(setting.items?.[0]?.value ?? "{}")?.enabled);
  } catch {
    enabled = false;
  }

  const token = secret(SECRET_NAMES.discord);
  if (!enabled || !token) {
    return {
      ran: false,
      status: "DISCONNECTED",
      reason: enabled ? "NO_BOT_SECRET" : "DETECTION_DISABLED",
      matched: [],
      unmatched: [],
      failures: [],
    };
  }

  const [guilds, clientsPage] = await Promise.all([
    discordGet("/users/@me/guilds", token),
    base44.entities.Client.filter({ status: "ACTIVE" }, { sort: "name", limit: 200 }),
  ]);
  const byName = new Map((clientsPage.items ?? []).map((client) => [normalise(client.name), client]));
  const matched = [];
  const unmatched = [];
  const failures = [];

  for (const guild of (guilds ?? []).slice(0, DETECTION_LIMITS.serversPerRun)) {
    const client = byName.get(normalise(guild.name));
    if (!client) {
      // Server name only: never a message body.
      unmatched.push({ server: guild.name, reason: "NO_CLIENT_MATCH" });
      continue;
    }
    try {
      const detected = await detectStage({ guild, client, token, base44 });
      if (!detected) {
        failures.push({ server: guild.name, reason: "NO_STAGE_RETURNED" });
        continue;
      }
      await base44.entities.ClientProgress.create({
        clientId: client.id,
        stage: detected.stage,
        source: "AI_DISCORD",
        notes: detected.reasoning,
        updatedAt: new Date().toISOString(),
      });
      matched.push({ server: guild.name, client: client.name, stage: detected.stage });
    } catch (error) {
      failures.push({ server: guild.name, reason: String(error?.message ?? "RUN_FAILED").slice(0, 120) });
    }
  }

  return { ran: true, status: "OK", reason: null, matched, unmatched, failures };
}

async function probe(id, base44) {
  const apiKey = secret(SECRET_NAMES[id]);
  if (!apiKey) return { configured: false, connected: false, message: "No credential is set." };

  if (id === "youtube") {
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "id");
    url.searchParams.set("id", "dQw4w9WgXcQ");
    url.searchParams.set("key", apiKey);
    const response = await fetch(url);
    if (!response.ok) {
      return { configured: true, connected: false, message: `YouTube answered ${response.status}.` };
    }
    return {
      configured: true,
      connected: true,
      message: "YouTube Data API answered the read-only check.",
    };
  }

  if (id === "discord") {
    const response = await fetch(`${DISCORD_API}/users/@me`, {
      headers: { Authorization: `Bot ${apiKey}` },
    });
    if (!response.ok) {
      return { configured: true, connected: false, message: `Discord answered ${response.status}.` };
    }
    const bot = await response.json().catch(() => ({}));
    return {
      configured: true,
      connected: true,
      message: `Bot token accepted${bot?.username ? ` for ${bot.username}` : ""}. No messages were read.`,
    };
  }

  if (id === "notion") {
    const response = await fetch("https://api.notion.com/v1/users/me", {
      headers: { Authorization: `Bearer ${apiKey}`, "Notion-Version": "2022-06-28" },
    });
    if (!response.ok) {
      return { configured: true, connected: false, message: `Notion answered ${response.status}.` };
    }
    return { configured: true, connected: true, message: "Notion accepted the token. No pages were read." };
  }

  return { configured: false, connected: false, message: "Unknown integration." };
}

export default async function (req) {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  // Every action below spends app-owned credentials and third-party quota, so the
  // endpoint enforces the same owner rule its callers do instead of trusting them.
  if (user.role !== "admin") {
    return Response.json({ error: "Only the owner can run integration actions." }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const action = String(body?.action ?? "");
  const payload = body?.payload ?? {};

  try {
    if (action === "probe") {
      return Response.json(await probe(String(payload.id ?? ""), base44));
    }

    if (action === "youtube-channel") {
      const apiKey = secret(SECRET_NAMES.youtube);
      if (!apiKey) {
        return Response.json({
          connected: false,
          reason: "NOT_CONFIGURED",
          message: "This tool will be available once you connect your API key",
        });
      }
      const read = await readChannel(payload.channelUrl, apiKey, "snippet,contentDetails");
      if (!read.ok) return Response.json({ connected: false, reason: read.reason, message: read.message });

      const uploads = await newestUploads(read.channel, apiKey, MAX_UPLOADS);
      return Response.json({
        connected: true,
        channel: {
          id: read.channel.id,
          title: read.channel.snippet?.title ?? "Untitled channel",
          description: read.channel.snippet?.description ?? "",
          thumbnail:
            read.channel.snippet?.thumbnails?.high?.url ??
            read.channel.snippet?.thumbnails?.default?.url ??
            null,
        },
        uploads: uploads.map(({ id, title, publishedAt, durationSeconds }) => ({
          id,
          title,
          publishedAt,
          durationSeconds,
        })),
      });
    }

    if (action === "youtube-analytics") {
      const apiKey = secret(SECRET_NAMES.youtube);
      if (!apiKey) {
        return Response.json({
          ok: false,
          reason: "NOT_CONFIGURED",
          message: "This tool will be available once you connect your API key",
        });
      }
      const read = await readChannel(
        payload.channelUrl,
        apiKey,
        "snippet,contentDetails,statistics",
      );
      if (!read.ok) return Response.json({ ok: false, reason: read.reason, message: read.message });

      const channel = read.channel;
      const videos = await newestUploads(channel, apiKey, MAX_VIDEOS);
      const subscribers = channel.statistics?.hiddenSubscriberCount
        ? null
        : numberOrNull(channel.statistics?.subscriberCount);

      return Response.json({
        ok: true,
        channel: {
          id: channel.id,
          title: channel.snippet?.title ?? "Untitled channel",
          thumbnail: channel.snippet?.thumbnails?.high?.url ?? null,
        },
        videos,
        totals: {
          views: numberOrNull(channel.statistics?.viewCount),
          subscribers,
        },
      });
    }

    if (action === "discord-stage-run") {
      return Response.json(await discordStageRun(base44));
    }

    return Response.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: String(error?.message ?? "The request failed.").slice(0, 240) },
      { status: 400 },
    );
  }
}