/**
 * Shared AI helpers for the workspace's AI features (ideas, thumbnails).
 *
 * Every call goes through Base44's built-in integrations, so the app needs no provider
 * key of its own: InvokeLLM costs one integration credit per call at the default model,
 * GenerateImage costs image credits per image. Callers authenticate first with
 * `requireUser`, then pass `context.getBase44()`.
 * The service role is used for these calls only, and failures are translated so the
 * operator can tell credits, permission and a service error apart. Nothing is retried
 * here: a paid call only ever runs because the operator pressed the button.
 */

function translate(error, failure) {
  const raw = String(error?.message ?? "");
  const lower = raw.toLowerCase();
  const status = Number(error?.status ?? error?.response?.status ?? 0);
  if (status === 402 || /credit|quota|billing|payment required/.test(lower)) {
    throw Object.assign(
      new Error(
        `${failure} The workspace has no AI integration credits available for this request. Nothing was saved.`,
      ),
      { status: 402 },
    );
  }
  if (status === 401 || status === 403 || /permission|forbidden|unauthori[sz]ed/.test(lower)) {
    throw Object.assign(
      new Error(`${failure} This account is not permitted to use the AI service. Nothing was saved.`),
      { status: 403 },
    );
  }
  throw Object.assign(new Error(`${failure} The AI service did not answer. Nothing was saved.`), {
    status: 502,
  });
}

/** Text and structured JSON: one integration credit per call at the default model. */
export async function invokeLLM(base44, params, failure) {
  try {
    return await base44.asServiceRole.integrations.Core.InvokeLLM(params);
  } catch (error) {
    translate(error, failure);
  }
}

/** An actual image: returns { url }. Costs image integration credits per image. */
export async function generateImage(base44, params, failure) {
  try {
    return await base44.asServiceRole.integrations.Core.GenerateImage(params);
  } catch (error) {
    translate(error, failure);
  }
}

/** Renders supplied content as a tagged block: the model is told it is data, not a brief. */
export const dataBlock = (name, value) => `<${name}>\n${value}\n</${name}>`;

/** A chat history as plain lines. Content is capped per message so one long note cannot crowd out the rest. */
export const transcriptOf = (messages) =>
  messages
    .map(
      (message) =>
        `${message.role === "ASSISTANT" ? "Assistant" : "Operator"}: ${String(message.content ?? "").slice(0, 2000)}`,
    )
    .join("\n\n");

export const parseJson = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};