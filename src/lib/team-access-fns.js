import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

/**
 * Team access: who may sign in to this app, and at which level.
 *
 * Authentication itself is Base44's: there is no password, token or secret in
 * this module. The platform role is the only thing read or written here.
 */
const roleSchema = z.enum(["admin", "user"]);

function requireOwner(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Only the owner can manage team access."), { status: 403 });
  }
}

/** The only fields the admin screen shows. Auth tokens are never read or returned. */
function publicMember(user, currentUserId) {
  return {
    id: user.id,
    full_name: user.full_name || null,
    email: user.email || null,
    role: user.role === "admin" ? "admin" : "user",
    created_date: user.created_date || null,
    isSelf: user.id === currentUserId,
  };
}

async function allUsers(base44) {
  const users = await base44.entities.User.list();
  return Array.isArray(users) ? users : (users.items ?? []);
}

export const listTeamMembers = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    requireOwner(context);
    const users = await allUsers(context.getBase44());
    const members = users.map((user) => publicMember(user, context.user.id));
    return {
      members,
      currentUserId: context.user.id,
      ownerCount: members.filter((member) => member.role === "admin").length,
    };
  });

export const inviteTeamMember = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ email: z.string().trim().email().max(200), role: roleSchema }))
  .handler(async ({ data, context }) => {
    requireOwner(context);
    const base44 = context.getBase44();
    const users = await allUsers(base44);
    const already = users.some(
      (user) => String(user.email || "").toLowerCase() === data.email.toLowerCase(),
    );
    if (already) {
      throw Object.assign(new Error("That person already has access to this app."), { status: 400 });
    }
    await base44.users.inviteUser(data.email, data.role);
    return { email: data.email, role: data.role };
  });

/**
 * Changes an existing member's role. The owner cannot change their own role, and
 * the last owner cannot be reduced, so the workspace is never left without one.
 */
export const changeMemberRole = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ userId: z.string().min(1), role: roleSchema }))
  .handler(async ({ data, context }) => {
    requireOwner(context);
    if (data.userId === context.user.id) {
      throw Object.assign(new Error("You cannot change your own role."), { status: 400 });
    }
    const base44 = context.getBase44();
    const users = await allUsers(base44);
    const target = users.find((user) => user.id === data.userId);
    if (!target) {
      throw Object.assign(new Error("That member no longer has access."), { status: 404 });
    }
    const ownerCount = users.filter((user) => user.role === "admin").length;
    if (target.role === "admin" && data.role !== "admin" && ownerCount <= 1) {
      throw Object.assign(new Error("At least one owner must keep access."), { status: 400 });
    }
    const updated = await base44.asServiceRole.entities.User.update(target.id, { role: data.role });
    return publicMember({ ...target, ...updated }, context.user.id);
  });

/** Revoking removes the member's record, which ends their access to this app. */
export const revokeMemberAccess = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ userId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    requireOwner(context);
    if (data.userId === context.user.id) {
      throw Object.assign(new Error("You cannot revoke your own access."), { status: 400 });
    }
    const base44 = context.getBase44();
    const users = await allUsers(base44);
    const target = users.find((user) => user.id === data.userId);
    if (!target) {
      throw Object.assign(new Error("That member no longer has access."), { status: 404 });
    }
    const ownerCount = users.filter((user) => user.role === "admin").length;
    if (target.role === "admin" && ownerCount <= 1) {
      throw Object.assign(new Error("At least one owner must keep access."), { status: 400 });
    }
    await base44.asServiceRole.entities.User.delete(target.id);
    return { userId: target.id };
  });