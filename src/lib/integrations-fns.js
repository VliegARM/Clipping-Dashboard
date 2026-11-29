import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { INTEGRATION_IDS, INTEGRATIONS, INTEGRATION_STATUS, integrationById } from "@/lib/integrations";

const STATUS_CATEGORY = "INTEGRATION_STATUS";
const WELCOME_KEY = "onboarding.integration_welcome";

function requireOwner(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Only the owner can manage integrations."), { status: 403 });
  }
}

function statusKey(id) {
  return `integration.${id}`;
}

function parseValue(row) {
  if (!row?.value) return null;
  try {
    return JSON.parse(row.value);
  } catch {
    return null;
  }
}

async function readRows(base44) {
  const page = await base44.entities.AppSetting.filter({ category: STATUS_CATEGORY }, { limit: 50 });
  return page.items ?? [];
}

/** Secret presence comes from a backend function: no credential is read in this file. */
async function secretPresence(base44) {
  const response = await base44.functions.invoke("integrationSecretStatus", {});
  return response?.data ?? {};
}

/** One record per integration: status, last test time and the last message. */
async function saveStatus(base44, id, payload, user) {
  const key = statusKey(id);
  const existing = await base44.entities.AppSetting.filter({ key }, { limit: 1 });
  const row = existing.items?.[0];
  const data = {
    key,
    value: JSON.stringify(payload),
    category: STATUS_CATEGORY,
    updatedAt: new Date().toISOString(),
    updatedBy: user?.full_name || user?.email || "owner",
  };
  if (row) return base44.entities.AppSetting.update(row.id, data);
  return base44.entities.AppSetting.create(data);
}

function stateOf(definition, rows, presence) {
  const row = rows.find((candidate) => candidate.key === statusKey(definition.id));
  const parsed = parseValue(row);
  // The built-in AI and image integrations already work: they are never shown
  // as disconnected, only as connected or as a real failure recorded by a test.
  const fallback = definition.builtIn
    ? {
        status: INTEGRATION_STATUS.CONNECTED,
        message: "Built into Base44 and already used by this app. Run a test to confirm credits and permissions.",
      }
    : { status: INTEGRATION_STATUS.NOT_CONFIGURED, message: null };
  return {
    id: definition.id,
    status: parsed?.status ?? fallback.status,
    lastTestedAt: parsed?.lastTestedAt ?? null,
    message: parsed?.message ?? fallback.message,
    secretPresent: definition.builtIn ? true : Boolean(presence?.[definition.id]),
  };
}

/** Real error text, labelled by the kind of failure the operator can act on. */
function friendlyError(error) {
  const raw = String(error?.message ?? "The test failed.").slice(0, 220);
  if (/credit/i.test(raw)) return `Not enough integration credits: ${raw}`.slice(0, 240);
  if (/permission|forbidden|unauthori|401|403/i.test(raw)) return `Permission denied: ${raw}`.slice(0, 240);
  if (/quota|rate limit|429/i.test(raw)) return `Quota or rate limit reached: ${raw}`.slice(0, 240);
  return raw;
}

async function runTest(id, base44) {
  if (id === "ai") {
    // Core integrations run on the service-role client inside a backend action.
    const reply = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: "Reply with the single word: connected",
    });
    return { status: INTEGRATION_STATUS.CONNECTED, message: `Model replied: ${String(reply).trim().slice(0, 60)}` };
  }

  if (id === "image") {
    const result = await base44.asServiceRole.integrations.Core.GenerateImage({
      prompt: "A single flat orange square centred on a black background, minimal, no text",
    });
    if (!result?.url) throw new Error("The image service returned no image.");
    return { status: INTEGRATION_STATUS.CONNECTED, message: "Test image generated. Each test uses one integration credit." };
  }

  // The credential and the live check live in the backend function; only the
  // outcome comes back here.
  const definition = integrationById(id);
  const response = await base44.functions.invoke("integrationSecureRun", {
    action: "probe",
    payload: { id },
  });
  const result = response?.data ?? {};
  if (!result.configured) {
    return {
      status: INTEGRATION_STATUS.NOT_CONFIGURED,
      message: `Add ${definition?.secretName ?? "the credential"} in Base44 Secrets, then test again.`,
    };
  }
  if (!result.connected) {
    throw Object.assign(new Error(result.message || "The service refused the check."), { status: 400 });
  }
  return { status: INTEGRATION_STATUS.CONNECTED, message: result.message };
}

/** Cards for the Settings page: real status, last test time and secret presence. */
export const getIntegrationState = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireOwner(context);
    const base44 = context.getBase44();
    const [rows, welcome] = await Promise.all([
      readRows(base44),
      base44.entities.AppSetting.filter({ key: WELCOME_KEY }, { limit: 1 }),
    ]);
    const presence = await secretPresence(base44);
    return {
      integrations: INTEGRATIONS.map((definition) => stateOf(definition, rows, presence)),
      hasRecords: rows.length > 0,
      welcomeDismissed: (welcome.items ?? []).length > 0,
    };
  });

/** Whether the owner still needs the first-launch welcome. */
export const getIntegrationWelcome = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") return { show: false, integrations: [] };
    const base44 = context.getBase44();
    const [rows, welcome] = await Promise.all([
      readRows(base44),
      base44.entities.AppSetting.filter({ key: WELCOME_KEY }, { limit: 1 }),
    ]);
    const presence = await secretPresence(base44);
    return {
      show: rows.length === 0 && (welcome.items ?? []).length === 0,
      integrations: INTEGRATIONS.map((definition) => stateOf(definition, rows, presence)),
    };
  });

/** Runs the real check for one integration and records the outcome. */
export const testIntegration = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.enum(INTEGRATION_IDS) }))
  .handler(async ({ data, context }) => {
    requireOwner(context);
    const base44 = context.getBase44();
    const testedAt = new Date().toISOString();
    let payload;
    try {
      const result = await runTest(data.id, base44);
      payload = { ...result, lastTestedAt: testedAt };
    } catch (error) {
      payload = { status: INTEGRATION_STATUS.ERROR, message: friendlyError(error), lastTestedAt: testedAt };
    }
    await saveStatus(base44, data.id, payload, context.user);
    return { id: data.id, ...payload };
  });

/** Built-in integrations have no key to remove, so only external ones disconnect. */
export const disconnectIntegration = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.enum(INTEGRATION_IDS) }))
  .handler(async ({ data, context }) => {
    requireOwner(context);
    const definition = integrationById(data.id);
    if (definition?.builtIn) {
      throw Object.assign(new Error("This integration is built into Base44, so there is no key to disconnect."), {
        status: 400,
      });
    }
    const payload = {
      status: INTEGRATION_STATUS.NOT_CONFIGURED,
      lastTestedAt: null,
      message: `Disconnected by the owner. Remove ${definition.secretName} in Base44 Secrets to revoke access fully.`,
    };
    await saveStatus(context.getBase44(), data.id, payload, context.user);
    return { id: data.id, ...payload };
  });

export const dismissIntegrationWelcome = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireOwner(context);
    const base44 = context.getBase44();
    const existing = await base44.entities.AppSetting.filter({ key: WELCOME_KEY }, { limit: 1 });
    const data = {
      key: WELCOME_KEY,
      value: JSON.stringify({ dismissed: true, at: new Date().toISOString() }),
      category: "GENERAL",
      updatedAt: new Date().toISOString(),
      updatedBy: context.user?.full_name || context.user?.email || "owner",
    };
    const row = existing.items?.[0];
    return row
      ? base44.entities.AppSetting.update(row.id, data)
      : base44.entities.AppSetting.create(data);
  });