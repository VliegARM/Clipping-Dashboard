/**
 * Safe configuration rule, adopted app-wide.
 *
 * 1. API keys, tokens, passwords and signing secrets live ONLY in Base44
 *    Secrets, and only the app's backend functions read them. No module under
 *    src/ reads a credential. They are never stored on an entity, never sent to
 *    the browser, and never rendered back into the interface.
 * 2. An AppSetting record stores one key and a non-sensitive value, grouped by
 *    category. Never a credential.
 * 3. Any field-level restriction that row-level rules cannot express is
 *    enforced inside the backend action that returns the data.
 */

/** The only fields an AppSetting record may carry. */
export const SETTING_FIELDS = [
  "key",
  "value",
  "category",
  "updatedAt",
  "updatedBy",
];

/** Anything that looks like a credential is refused before it is written. */
const SENSITIVE_PATTERN =
  /(secret|token|password|passwd|api[_-]?key|private[_-]?key|signing|credential|authorization|bearer|cookie|salt|hash)/i;

export function sensitiveSettingKeys(data = {}) {
  return Object.keys(data).filter(
    (key) => !SETTING_FIELDS.includes(key) || SENSITIVE_PATTERN.test(key),
  );
}

/** Throws if a payload would put a credential or an unknown field into AppSetting. */
export function assertNonSensitiveSetting(data) {
  const offending = sensitiveSettingKeys(data);
  if (offending.length > 0) {
    throw new Error(
      `AppSetting accepts non-sensitive values only. Move ${offending.join(", ")} to Base44 Secrets.`,
    );
  }
  return data;
}

/** The rule as stated in the owner-only settings panel. */
export const CONFIG_RULES = [
  {
    label: "Secrets",
    detail:
      "API keys, tokens, passwords and signing secrets live only in Base44 Secrets and are read inside server actions. They are never rendered back into the interface.",
  },
  {
    label: "AppSetting records",
    detail:
      "Non-sensitive values only, one record per key, grouped by category. Never a credential.",
  },
  {
    label: "Integrations",
    detail:
      "AI text and image generation run on Base44's built-in integrations. YouTube, Discord and Notion stay disconnected until you add their secrets and test them.",
  },
];