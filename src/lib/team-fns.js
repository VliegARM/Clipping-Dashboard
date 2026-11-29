import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const memberInput = z.object({
  id: z.string().optional(),
  clientId: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  role: z.enum(["CHANNEL_MANAGER", "SHORT_FORM_EDITOR", "LONG_FORM_EDITOR", "THUMBNAIL_DESIGNER"]),
  monthlyCost: z.number().min(0).max(1000000),
  capacityClients: z.number().int().min(0).max(20),
  active: z.boolean(),
});

/**
 * Team allocation in one call: one lane per active client with its assigned
 * people, and the cross-client view of each person against their capacity.
 * A person is the same person across clients when the name matches, because
 * TeamMember holds one row per client assignment.
 */
export const getTeamAllocation = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
  const base44 = context.getBase44();
  const [clientsPage, membersPage] = await Promise.all([
    base44.entities.Client.filter({}, { sort: "name", limit: 300 }),
    base44.entities.TeamMember.filter({}, { sort: "name", limit: 500 }),
  ]);

  const clients = (clientsPage.items ?? []).filter((client) => client.status !== "CHURNED");
  const members = membersPage.items ?? [];
  const activeMembers = members.filter((member) => member.active !== false);
  const nameById = new Map(clients.map((client) => [client.id, client.name]));

  const lanes = clients.map((client) => {
    const rows = members
      .filter((member) => member.clientId === client.id)
      .sort(
        (a, b) => String(a.role).localeCompare(String(b.role)) || a.name.localeCompare(b.name),
      );
    return {
      clientId: client.id,
      name: client.name,
      thumbnail: client.channelThumbnail ?? null,
      members: rows.map((member) => ({
        id: member.id,
        name: member.name,
        role: member.role,
        monthlyCost: Number(member.monthlyCost) || 0,
        capacityClients: Number(member.capacityClients) || 0,
        active: member.active !== false,
      })),
      totalCost: rows
        .filter((member) => member.active !== false)
        .reduce((total, member) => total + (Number(member.monthlyCost) || 0), 0),
    };
  });

  const byPerson = new Map();
  for (const member of activeMembers) {
    const key = member.name.trim().toLowerCase();
    const entry = byPerson.get(key) ?? {
      name: member.name.trim(),
      assignments: 0,
      capacity: 0,
      cost: 0,
      clients: [],
    };
    entry.assignments += 1;
    entry.capacity = Math.max(entry.capacity, Number(member.capacityClients) || 0);
    entry.cost += Number(member.monthlyCost) || 0;
    const clientName = nameById.get(member.clientId);
    if (clientName && !entry.clients.includes(clientName)) entry.clients.push(clientName);
    byPerson.set(key, entry);
  }

  const people = [...byPerson.values()]
    .map((person) => ({ ...person, over: person.assignments > person.capacity }))
    .sort(
      (a, b) =>
        Number(b.over) - Number(a.over) ||
        b.assignments - a.assignments ||
        a.name.localeCompare(b.name),
    );

  return {
    lanes,
    people,
    clientOptions: clients.map((client) => ({ value: client.id, label: client.name })),
    totals: {
      teamCost: lanes.reduce((total, lane) => total + lane.totalCost, 0),
      assignments: activeMembers.length,
      people: people.length,
      overCount: people.filter((person) => person.over).length,
      unassignedClients: lanes.filter((lane) => lane.members.length === 0).length,
    },
  };
});

/** Assignment and edits are the owner's: the role is checked before anything is written. */
export const saveTeamMember = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(memberInput)
  .handler(({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can assign or edit team members."), {
        status: 403,
      });
    }
    const base44 = context.getBase44();
    const { id, ...patch } = data;
    return id
      ? base44.entities.TeamMember.update(id, patch)
      : base44.entities.TeamMember.create(patch);
  });