/** Server validators answer with a JSON issue list; the operator gets a sentence instead. */
export function readableError(error, fallback) {
  const raw = String(error?.message ?? "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("[") || raw.startsWith("{")) {
    return "That request could not be sent as entered. Check the text and try again. Nothing was saved.";
  }
  return raw;
}