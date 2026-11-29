/**
 * The integrations this app can use, and the setup guide for each one.
 *
 * Non-sensitive only: names, statuses and instructions. Credentials live in
 * Base44 Secrets and are read inside server actions (`integrations-fns.js`).
 * Never put a key, token or password in this file or in an AppSetting record.
 */

export const INTEGRATION_STATUS = {
  NOT_CONFIGURED: "NOT_CONFIGURED",
  CONNECTED: "CONNECTED",
  ERROR: "ERROR",
};

export const STATUS_LABELS = {
  NOT_CONFIGURED: "Not configured",
  CONNECTED: "Connected",
  ERROR: "Error",
};

/** Shown at the top of every guide. */
export const CREDENTIAL_WARNING =
  "Credentials live in Base44 Secrets only. Never paste a key or token into this app's fields, into a chat message, or into a document. The app reads secrets on the server and never displays them.";

export const INTEGRATIONS = [
  {
    id: "ai",
    name: "AI provider",
    icon: "sparkles",
    builtIn: true,
    optional: false,
    summary:
      "Text generation for titles, ideas and channel analysis. Runs on Base44's built-in model access, so there is no provider key to paste.",
    secretName: null,
    guide: {
      estimatedTime: "1 minute",
      intro:
        "Agency Admin already calls Base44's built-in AI integration (InvokeLLM). Nothing needs installing and no key is stored in this app.",
      steps: [
        {
          title: "Nothing to install",
          detail:
            "Titles, ideas and channel analysis call Base44's built-in AI integration. There is no provider account or API key involved.",
        },
        {
          title: "Check your integration credits",
          detail:
            "AI calls use integration credits on the Base44 workspace. Check the balance before a heavy ideation session.",
        },
        {
          title: "Run Test Connection",
          detail:
            "The test sends one short prompt and reports the real answer, including a credit or permission error if the workspace has none left.",
        },
      ],
      checklist: [
        "Built-in AI access is available to this app",
        "The workspace has integration credits left",
        "Test Connection reports Connected",
      ],
      examples: [
        {
          label: "Where the app calls AI",
          code: "Ideation: titles and ideas\nClients: channel analysis\nThumbnails: image prompts",
        },
      ],
    },
  },
  {
    id: "image",
    name: "Image provider",
    icon: "image",
    builtIn: true,
    optional: false,
    summary:
      "Thumbnail generation. Runs on Base44's built-in image integration, so there is no provider key to paste.",
    secretName: null,
    guide: {
      estimatedTime: "1 minute",
      intro:
        "Thumbnail generation already calls Base44's built-in image integration (GenerateImage). No key is stored in this app.",
      steps: [
        {
          title: "Nothing to install",
          detail:
            "The Thumbnails workspace calls Base44's built-in image generation directly, with no provider account of its own.",
        },
        {
          title: "Know the cost",
          detail:
            "Each generated image uses integration credits. Test Connection generates one small image so the reported state is real.",
        },
        {
          title: "Run Test Connection",
          detail:
            "A successful test returns Connected. A credit, permission or service failure is reported on the card.",
        },
      ],
      checklist: [
        "Built-in image access is available to this app",
        "The workspace has integration credits left",
        "Test Connection reports Connected",
      ],
      examples: [
        {
          label: "Where the app calls image generation",
          code: "Thumbnails: one image per generation request",
        },
      ],
    },
  },
  {
    id: "youtube",
    name: "YouTube Data API",
    icon: "youtube",
    builtIn: false,
    optional: true,
    summary:
      "Read-only channel and upload data, used to fill in a client's channel analysis and daily performance snapshots.",
    secretName: "YOUTUBE_API_KEY",
    guide: {
      estimatedTime: "6 minutes",
      intro:
        "The YouTube Data API is read-only here. The key is stored once in Base44 Secrets and used by the server only.",
      steps: [
        {
          title: "Open Google Cloud Console",
          detail: "console.cloud.google.com, then pick or create the project that will own the key.",
        },
        {
          title: "Enable the YouTube Data API v3",
          detail: "APIs & Services, Library, search for YouTube Data API v3, then Enable.",
        },
        {
          title: "Create an API key",
          detail:
            "APIs & Services, Credentials, Create credentials, API key. Restrict the key to the YouTube Data API v3.",
        },
        {
          title: "Store it in Base44 Secrets",
          detail:
            "In your Base44 dashboard open Secrets, Add Secret, name it YOUTUBE_API_KEY and paste the value there. Do not paste it anywhere in this app.",
        },
        {
          title: "Test the connection",
          detail:
            "Test Connection runs one read-only request and reports key, permission or quota errors exactly as YouTube returns them.",
        },
      ],
      checklist: [
        "YouTube Data API v3 is enabled on the project",
        "The key is restricted to that API",
        "YOUTUBE_API_KEY exists in Base44 Secrets",
        "Test Connection reports Connected",
      ],
      examples: [
        { label: "Secret name", code: "YOUTUBE_API_KEY" },
        {
          label: "The read-only request the test makes",
          code: "GET https://www.googleapis.com/youtube/v3/videos?part=id&id=dQw4w9WgXcQ&key=YOUR_YOUTUBE_API_KEY",
        },
      ],
    },
  },
  {
    id: "discord",
    name: "Discord bot",
    icon: "messages",
    builtIn: false,
    optional: true,
    summary:
      "Read-only access to the production servers, so client work discussed in Discord can be referenced in the app.",
    secretName: "DISCORD_BOT_TOKEN",
    guide: {
      estimatedTime: "8 minutes",
      intro:
        "This build reads messages only. The bot never posts, edits or deletes anything in a server.",
      steps: [
        {
          title: "Create the application",
          detail: "discord.com/developers/applications, New Application, and name it after the agency.",
        },
        {
          title: "Add a bot and copy its token",
          detail:
            "Bot tab, Add Bot, Reset Token. The token is shown once. Copy it straight into Base44 Secrets, never into a document or a chat.",
        },
        {
          title: "Enable the message content intent",
          detail:
            "Bot tab, Privileged Gateway Intents, turn on Message Content Intent. Without it the bot cannot read message text.",
        },
        {
          title: "Invite it read-only",
          detail:
            "OAuth2, URL Generator, scopes bot, permissions View Channels and Read Message History only.",
        },
        {
          title: "Store the token in Base44 Secrets",
          detail:
            "Base44 dashboard, Secrets, Add Secret, name it DISCORD_BOT_TOKEN, paste the token there.",
        },
        {
          title: "Test the connection",
          detail:
            "Test Connection asks Discord who the bot is. It reads no messages and sends nothing.",
        },
      ],
      checklist: [
        "Message Content Intent is enabled",
        "The bot is invited with read-only permissions",
        "DISCORD_BOT_TOKEN exists in Base44 Secrets",
        "Test Connection reports Connected",
      ],
      examples: [
        { label: "Secret name", code: "DISCORD_BOT_TOKEN" },
        {
          label: "The read-only request the test makes",
          code: "GET https://discord.com/api/v10/users/@me\nAuthorization: Bot YOUR_DISCORD_BOT_TOKEN",
        },
      ],
    },
  },
  {
    id: "notion",
    name: "Notion",
    icon: "notebook",
    builtIn: false,
    optional: true,
    summary:
      "Reads a shared Notion page or database, for agencies that keep client briefs there.",
    secretName: "NOTION_API_KEY",
    guide: {
      estimatedTime: "4 minutes",
      intro:
        "Notion is optional in this training build. Leave it disconnected unless your briefs live there.",
      steps: [
        {
          title: "Create an internal integration",
          detail: "notion.so/my-integrations, New integration, and choose the agency workspace.",
        },
        {
          title: "Copy the internal secret",
          detail:
            "The Internal Integration Secret is shown once. Copy it straight into Base44 Secrets.",
        },
        {
          title: "Share the content with it",
          detail:
            "In Notion open the page or database, then the ••• menu, Connections, and add your integration.",
        },
        {
          title: "Store it in Base44 Secrets",
          detail:
            "Base44 dashboard, Secrets, Add Secret, name it NOTION_API_KEY, paste the secret there.",
        },
        {
          title: "Test the connection",
          detail:
            "Test Connection asks Notion which integration the token belongs to. It reads no pages.",
        },
      ],
      checklist: [
        "The integration exists in the agency's Notion workspace",
        "The brief pages are shared with the integration",
        "NOTION_API_KEY exists in Base44 Secrets",
        "Test Connection reports Connected",
      ],
      examples: [
        { label: "Secret name", code: "NOTION_API_KEY" },
        {
          label: "The read-only request the test makes",
          code: "GET https://api.notion.com/v1/users/me\nAuthorization: Bearer YOUR_NOTION_API_KEY\nNotion-Version: 2022-06-28",
        },
      ],
    },
  },
];

export const INTEGRATION_IDS = INTEGRATIONS.map((integration) => integration.id);

export function integrationById(id) {
  return INTEGRATIONS.find((integration) => integration.id === id) ?? null;
}