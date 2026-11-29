/** Shared labels for client plans, statuses and production stages. */

export const PLAN_TYPES = [
  { value: "TEAM_ONLY", label: "Team only" },
  { value: "PERSONAL_INVOLVED", label: "Personal involved" },
  { value: "CUSTOM", label: "Custom" },
];

const PLAN_LABELS = PLAN_TYPES.reduce((acc, plan) => ({ ...acc, [plan.value]: plan.label }), {});

export function planLabel(client) {
  if (!client) return "—";
  if (client.planType === "CUSTOM" && client.customPlanLabel) return client.customPlanLabel;
  return PLAN_LABELS[client.planType] ?? "—";
}

export const CLIENT_STATUSES = [
  { value: "ACTIVE", label: "Active" },
  { value: "CHURNED", label: "Churned" },
];

export function statusLabel(status) {
  return CLIENT_STATUSES.find((item) => item.value === status)?.label ?? "—";
}

export const STAGES = [
  { value: "WAITING_FOR_FOOTAGE", label: "Waiting for footage" },
  { value: "FILMING", label: "Filming" },
  { value: "EDITING_SHORT_FORM", label: "Editing short form" },
  { value: "EDITING_LONG_FORM", label: "Editing long form" },
  { value: "DESIGNING_THUMBNAIL", label: "Designing thumbnail" },
  { value: "IN_REVIEW", label: "In review" },
  { value: "UPLOADING", label: "Uploading" },
  { value: "PUBLISHED", label: "Published" },
];

const STAGE_LABELS = STAGES.reduce((acc, stage) => ({ ...acc, [stage.value]: stage.label }), {});

export function stageLabel(stage) {
  return STAGE_LABELS[stage] ?? "No stage yet";
}

export const TEAM_ROLES = [
  { value: "CHANNEL_MANAGER", label: "Channel manager" },
  { value: "SHORT_FORM_EDITOR", label: "Short form editor" },
  { value: "LONG_FORM_EDITOR", label: "Long form editor" },
  { value: "THUMBNAIL_DESIGNER", label: "Thumbnail designer" },
];

const TEAM_ROLE_LABELS = TEAM_ROLES.reduce((acc, role) => ({ ...acc, [role.value]: role.label }), {});

export function teamRoleLabel(role) {
  return TEAM_ROLE_LABELS[role] ?? "Team member";
}

/** Custom plans choose a monthly fee inside this range, in whole currency units. */
export const CUSTOM_MONTHLY_MIN = 1000;
export const CUSTOM_MONTHLY_MAX = 20000;
export const CUSTOM_MONTHLY_STEP = 1000;

/** Snaps any value onto the custom stepper's range and increments. */
export function clampCustomMonthly(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return CUSTOM_MONTHLY_MIN;
  const stepped = Math.round(amount / CUSTOM_MONTHLY_STEP) * CUSTOM_MONTHLY_STEP;
  return Math.min(CUSTOM_MONTHLY_MAX, Math.max(CUSTOM_MONTHLY_MIN, stepped));
}