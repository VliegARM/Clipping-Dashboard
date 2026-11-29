/**
 * App-wide access policy for Agency Admin.
 *
 * Two access levels:
 *  - OWNER: full administration of the app.
 *  - TEAM_MEMBER: reads operational records and may run only the operational
 *    actions explicitly allow-listed for members.
 *
 * Baseline for every operational entity created in this app:
 *  - read:   any authenticated team member (`{{user.id}}` present).
 *  - create / update / delete: OWNER only, unless an operational action is
 *    explicitly allow-listed for TEAM_MEMBER below.
 *  - anonymous access: denied on every entity.
 *  - integrations, secrets, roles and app settings: OWNER only.
 *
 * Row-level rules cannot hide a single field on a readable record, so any
 * field-level restriction (internal rates, client contacts, credentials)
 * must be enforced inside the backend action that returns the data.
 *
 * The platform's built-in `role` field is the source of truth: `admin` is the
 * OWNER of this app, `user` is a TEAM_MEMBER. Keeping that mapping means
 * invitations and platform administration keep working unchanged.
 */
export const ACCESS_LEVELS = {
  OWNER: "OWNER",
  TEAM_MEMBER: "TEAM_MEMBER",
};

/** Capabilities no TEAM_MEMBER holds. */
const OWNER_ONLY = [
  "operations.write",
  "admin.roles",
  "admin.settings",
  "admin.integrations",
  "admin.secrets",
];

/** Capabilities a TEAM_MEMBER holds. */
const MEMBER_ALLOWED = ["operations.read", "operations.act"];

export function accessLevelOf(user) {
  return user?.role === "admin" ? ACCESS_LEVELS.OWNER : ACCESS_LEVELS.TEAM_MEMBER;
}

export function can(user, capability) {
  if (accessLevelOf(user) === ACCESS_LEVELS.OWNER) return true;
  return MEMBER_ALLOWED.includes(capability) && !OWNER_ONLY.includes(capability);
}

/** The two roles as described on the Team access screen. */
export const ROLE_DESCRIPTIONS = [
  {
    level: ACCESS_LEVELS.OWNER,
    label: "OWNER",
    detail:
      "Full administration: every client, payment, team and analytics record, plus integrations, secrets and roles. Can invite people, change roles and revoke access.",
  },
  {
    level: ACCESS_LEVELS.TEAM_MEMBER,
    label: "TEAM_MEMBER",
    detail:
      "Operational use: reads the production pages and records stage moves and paid payments. Cannot change roles, settings or integrations, and cannot delete records.",
  },
];

/** The policy as shown in the app: read and write rules per scope. */
export const POLICY_SCOPES = [
  {
    scope: "Operational records",
    note: "Clients, content clips, assignments and deliverables.",
    read: "authenticated",
    write: "owner",
  },
  {
    scope: "Approved member actions",
    note: "Only the operational actions explicitly allow-listed for TEAM_MEMBER.",
    read: "authenticated",
    write: "members",
  },
  {
    scope: "Roles, settings, integrations and secrets",
    note: "Held by OWNER alone. Enforced on the server, not only in the interface.",
    read: "owner",
    write: "owner",
  },
  {
    scope: "Anonymous visitors",
    note: "No data access of any kind. Sign-in is required for the whole app.",
    read: "denied",
    write: "denied",
  },
];