import { createClientFromRequest } from "npm:@base44/sdk";
import { secrets } from "base44:runtime";

/**
 * Which third-party credentials are present, as booleans only. The values never
 * leave this function, so no module under src/ ever touches a secret.
 */
const SECRET_NAMES = {
  youtube: "YOUTUBE_API_KEY",
  discord: "DISCORD_BOT_TOKEN",
  notion: "NOTION_API_KEY",
};

export default async function (req) {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const presence = {};
  for (const [key, name] of Object.entries(SECRET_NAMES)) {
    presence[key] = Boolean(secrets.get(name));
  }
  return Response.json(presence);
}