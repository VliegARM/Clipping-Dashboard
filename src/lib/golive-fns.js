import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

/**
 * The published address of this app, kept in one AppSetting row so the owner has
 * a single place to record it. Nothing here publishes anything: the address only
 * exists after the app has been published.
 */
const KEY = "published_app_url";

function parseStored(value) {
  try {
    return JSON.parse(value ?? "");
  } catch {
    return null;
  }
}

async function findRow(base44) {
  const page = await base44.asServiceRole.entities.AppSetting.filter({ key: KEY }, { limit: 1 });
  return (Array.isArray(page) ? page : page.items)?.[0] ?? null;
}

export const getGoLiveUrl = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const row = await findRow(context.getBase44());
    const stored = row ? parseStored(row.value) : null;
    if (!stored?.url) return null;
    return { url: stored.url, savedAt: stored.savedAt ?? null, savedBy: stored.savedBy ?? null };
  });

/** Only the published https address is accepted: editor and preview links are refused. */
export const saveGoLiveUrl = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ url: z.string().trim().min(1).max(300) }))
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can save the live address."), { status: 403 });
    }

    let parsed;
    try {
      parsed = new URL(data.url);
    } catch {
      throw Object.assign(new Error("Enter the full address, starting with https://."), {
        status: 400,
      });
    }
    if (parsed.protocol !== "https:") {
      throw Object.assign(new Error("The live address has to start with https://."), { status: 400 });
    }
    if (/preview|editor|localhost|127\.0\.0\.1/i.test(parsed.hostname + parsed.pathname)) {
      throw Object.assign(
        new Error("That looks like an editor or preview address. Use the published app address."),
        { status: 400 },
      );
    }

    const base44 = context.getBase44();
    const name = context.user?.full_name || context.user?.email || "Owner";
    const value = JSON.stringify({
      url: parsed.toString(),
      savedAt: new Date().toISOString(),
      savedBy: name,
    });
    const patch = {
      value,
      category: "GENERAL",
      updatedAt: new Date().toISOString(),
      updatedBy: name,
    };
    const existing = await findRow(base44);

    return existing
      ? base44.asServiceRole.entities.AppSetting.update(existing.id, patch)
      : base44.asServiceRole.entities.AppSetting.create({ key: KEY, ...patch });
  });