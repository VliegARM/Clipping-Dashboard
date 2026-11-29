/**
 * DEMO_MODE, for a future public clone of this app.
 *
 * Off here: this is the private training app, and every page still requires a
 * signed-in team member. When a clone turns it on, an anonymous visitor gets the
 * read-only side of the app (navigation, search, filters, charts, accordions,
 * images) and no mutation at all. The writes are already gated on the server:
 * every mutation requires a signed-in caller, and the record rules refuse
 * anonymous writes, so a visitor cannot create, edit, delete, mark paid, send AI
 * messages, train knowledge, invite users, test integrations or call a backend
 * function even if a control were shown.
 */
export const DEMO_MODE = {
  enabled: false,
  banner: "Reference demo: changes disabled",
  reads: ["navigation", "search", "filters", "charts", "accordions", "image viewing"],
  blocked: [
    "create",
    "edit",
    "delete",
    "mark paid",
    "send AI messages",
    "train knowledge",
    "invite users",
    "test integrations",
    "call backend functions",
  ],
};

/** True only for an anonymous visitor while demo mode is switched on. */
export function isDemoReadOnly(user) {
  return DEMO_MODE.enabled && !user;
}

export function assertDemoWriteAllowed(user) {
  if (isDemoReadOnly(user)) {
    throw Object.assign(new Error(DEMO_MODE.banner), { status: 403 });
  }
}