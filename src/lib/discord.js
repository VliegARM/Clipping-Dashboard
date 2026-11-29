import { STAGES } from "@/lib/clients";

/** Every stage the detector may return. The same list the pipeline uses. */
export const DETECTABLE_STAGES = STAGES.map((stage) => stage.value);

/**
 * The Discord stage-detection contract.
 *
 * Disconnected in this build: no schedule is registered, no bot secret is read
 * at page load and nothing is called live. The contract is what a scheduled run
 * would follow once the owner enables it.
 */
export const DISCORD_DETECTION_CONTRACT = {
  id: "discord-stage-detection",
  status: "DISCONNECTED",
  enabledSettingKey: "discord_stage_detection",
  secretName: "DISCORD_BOT_TOKEN",
  schedule: {
    everyMinutes: 30,
    cron: "*/30 * * * *",
    registered: false,
    note: "No schedule exists. Nothing runs until the owner enables detection and adds the read-only bot secret.",
  },
  inputs: {
    discord: [
      "GET /users/@me/guilds",
      "GET /guilds/{guildId}/channels",
      "GET /channels/{channelId}/messages?limit=20",
    ],
    match: "The Discord server name is compared with each Client name, trimmed and case-insensitive.",
    ai: "InvokeLLM returns one allowed stage plus a short reasoning line.",
  },
  allowedStages: DETECTABLE_STAGES,
  writes: {
    entity: "ClientProgress",
    source: "AI_DISCORD",
    fields: ["clientId", "stage", "source", "notes", "updatedAt"],
  },
  limits: { messagesPerChannel: 20, channelsPerServer: 3, serversPerRun: 50 },
  logging:
    "A match failure records the server name and the reason only. Message content is never logged, stored on a failure, or echoed back.",
};