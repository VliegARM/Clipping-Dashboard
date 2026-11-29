import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { teamRoleLabel } from "@/lib/clients";
import { formatMoney } from "@/lib/currency";

/** One active client's team: who is on it, what they cost, how much they can carry. */
export default function TeamLane({ lane, canEdit, onAssign, onEdit }) {
  return (
    <GlassCard variant="flush">
      <header className="flex items-start gap-3 border-b border-[var(--hairline)] px-4 py-3.5">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-[10px] border border-[var(--hairline)] bg-[var(--surface-2)]">
          {lane.thumbnail ? (
            <Image src={lane.thumbnail} alt="" className="h-full w-full" fittingType="fill" />
          ) : (
            <span
              className="flex h-full w-full items-center justify-center text-label font-semibold text-muted-foreground"
              aria-hidden="true"
            >
              {(lane.name ?? "?").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to="/clients/$clientId"
            params={{ clientId: lane.clientId }}
            className="block truncate text-body font-medium text-foreground underline-offset-4 hover:underline"
          >
            {lane.name}
          </Link>
          <p className="mt-0.5 text-caption text-muted-foreground">
            {lane.members.length} assigned · {formatMoney(lane.totalCost)} team cost /mo
          </p>
        </div>
        {canEdit && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onAssign(lane.clientId)}
            className="h-9 shrink-0 rounded-[10px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Assign
          </Button>
        )}
      </header>

      {lane.members.length === 0 ? (
        <p className="px-4 py-4 text-caption leading-relaxed text-muted-foreground">
          No one assigned yet.{" "}
          {canEdit
            ? "Assign the channel manager and editors before production starts."
            : "The owner assigns the team."}
        </p>
      ) : (
        <ul className="divide-y divide-[var(--hairline)]">
          {lane.members.map((member) => (
            <li key={member.id} className="flex items-start justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-body font-medium text-foreground">
                  {member.name}
                  {member.active === false && (
                    <span className="ml-2 text-caption font-normal text-muted-foreground">
                      inactive
                    </span>
                  )}
                </p>
                <p className="mt-0.5 truncate text-caption text-muted-foreground">
                  {teamRoleLabel(member.role)} · capacity {member.capacityClients} client
                  {member.capacityClients === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <p className="numeric text-label text-foreground">
                  {formatMoney(member.monthlyCost)}
                  <span className="text-caption font-normal text-muted-foreground"> /mo</span>
                </p>
                {canEdit && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEdit(member, lane.clientId)}
                    className="h-8 rounded-[8px] px-2 text-caption"
                  >
                    Edit
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}