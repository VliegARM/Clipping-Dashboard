/**
 * How a client's contentStrategy is stored and read.
 *
 * Generated strategy is stored as JSON: { bullets: [{ change, to, reasoning }],
 * growthOpportunities, source }. Strategies written before that existed are plain
 * text; they are split into rows line by line and never thrown away.
 */
const BULLET_PREFIX = /^[\s>*•\-–—]+/;
const NUMBERING = /^\d+[.)]\s+/;
const REASONING_SPLIT = /\s+(?:—|–|-|→|->)\s+/;

export const EMPTY_STRATEGY = {
  bullets: [],
  growthOpportunities: [],
  source: null,
  generated: false,
};

function splitReasoning(line) {
  const match = line.match(REASONING_SPLIT);
  if (!match) return { head: line, reasoning: "" };
  return {
    head: line.slice(0, match.index).trim(),
    reasoning: line.slice(match.index + match[0].length).trim(),
  };
}

function rowFromText(raw) {
  const cleaned = String(raw ?? "").replace(NUMBERING, "").replace(BULLET_PREFIX, "").trim();
  if (!cleaned) return null;
  const { head, reasoning } = splitReasoning(cleaned);
  if (!head) return null;
  return { change: head, to: "", reasoning };
}

function rowFromValue(value) {
  if (typeof value === "string") return rowFromText(value);
  if (!value || typeof value !== "object") return null;
  const change = value.change ?? value.recommendation ?? value.action ?? value.title;
  if (!change) return null;
  return {
    change: String(change).trim(),
    to: String(value.to ?? value.target ?? value.changeTo ?? "").trim(),
    reasoning: String(value.reasoning ?? value.why ?? value.detail ?? value.description ?? "").trim(),
  };
}

function tryParseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function parseContentStrategy(raw) {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (!text) return EMPTY_STRATEGY;

  const structured = text.startsWith("{") || text.startsWith("[") ? tryParseJson(text) : null;
  if (structured) {
    const list = Array.isArray(structured)
      ? structured
      : (structured.bullets ?? structured.contentStrategy ?? structured.recommendations ?? []);
    return {
      bullets: (Array.isArray(list) ? list : []).map(rowFromValue).filter(Boolean),
      growthOpportunities: Array.isArray(structured?.growthOpportunities)
        ? structured.growthOpportunities.map((item) => String(item).trim()).filter(Boolean)
        : [],
      source: structured?.source ?? null,
      generated: true,
    };
  }

  const bullets = text
    .split(/\r?\n|\s+•\s+/)
    .map(rowFromText)
    .filter(Boolean);

  return { ...EMPTY_STRATEGY, bullets };
}

/** Serializes generated strategy back into the stored JSON shape. */
export function serializeContentStrategy({ contentStrategy, growthOpportunities, source }) {
  return JSON.stringify({
    bullets: contentStrategy ?? [],
    growthOpportunities: growthOpportunities ?? [],
    source: source ?? null,
  });
}