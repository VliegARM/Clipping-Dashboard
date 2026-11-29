/**
 * The four-minute rule — the app's single definition of long form vs short form.
 *
 * A video is LONG_FORM when its duration is 240 seconds (four minutes) or longer.
 * Anything shorter than 240 seconds is SHORT_FORM.
 *
 * This helper is the only place that decision is made. Analysis, titles, ideas and
 * analytics all call it, so the same clip is classified the same way everywhere.
 * Membership in YouTube's Shorts tab is NEVER the definition: the tab is not a
 * reliable measure of length (a vertical clip can be longer or shorter than the
 * threshold, and the tab's contents change), so duration is the only input.
 */

export const LONG_FORM_THRESHOLD_SECONDS = 240;

export const VIDEO_FORMATS = {
  LONG_FORM: "LONG_FORM",
  SHORT_FORM: "SHORT_FORM",
};

/** Returns "LONG_FORM" or "SHORT_FORM", or null when the duration is unusable. */
export function classifyVideoDuration(durationSeconds) {
  const seconds = Number(durationSeconds);
  if (!Number.isFinite(seconds) || seconds < 0) return null;
  return seconds >= LONG_FORM_THRESHOLD_SECONDS ? VIDEO_FORMATS.LONG_FORM : VIDEO_FORMATS.SHORT_FORM;
}

export function isLongForm(durationSeconds) {
  return classifyVideoDuration(durationSeconds) === VIDEO_FORMATS.LONG_FORM;
}

export function isShortForm(durationSeconds) {
  return classifyVideoDuration(durationSeconds) === VIDEO_FORMATS.SHORT_FORM;
}