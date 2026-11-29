import DetailPanel, { PanelEmpty } from "@/components/clients/detail/DetailPanel";
import { formatMoney } from "@/lib/currency";
import { teamRoleLabel } from "@/lib/clients";

export default function ClientTeamPanel({ members, canSeeCost, className }) {
  return (
    <DetailPanel
      title="Team"
      caption={members.length === 0 ? "No one assigned yet" : `${members.length} assigned`}
      action={{ label: "Open Team", to: "/team" }}
      className={className}
    >
      {members.length === 0 ? (
        <PanelEmpty>
          No team members are assigned to this client yet. Assignments made on the Team page appear
          here.
        </PanelEmpty>
      ) : (
        <ul className="-mx-1 divide-y divide-[var(--hairline)]">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-3 px-1 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-body font-medium text-foreground">{member.name}</p>
                <p className="truncate text-caption text-muted-foreground">
                  {teamRoleLabel(member.role)}
                  {member.active === false ? " · inactive" : ""}
                </p>
              </div>
              {canSeeCost && (
                <p className="numeric shrink-0 text-label text-foreground">
                  {formatMoney(member.monthlyCost)}
                  <span className="text-caption font-normal text-muted-foreground"> /mo</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </DetailPanel>
  );
}