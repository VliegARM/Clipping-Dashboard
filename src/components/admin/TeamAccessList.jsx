import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { changeMemberRole, listTeamMembers, revokeMemberAccess } from "@/lib/team-access-fns";
import RoleBadge from "@/components/shell/RoleBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import RoleChangeDialog from "@/components/admin/RoleChangeDialog";
import RevokeAccessDialog from "@/components/admin/RevokeAccessDialog";

function initials(name, email) {
  const source = (name || email || "?").trim();
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return (parts[0]?.[0] ?? "?").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
}

export default function TeamAccessList() {
  const queryClient = useQueryClient();
  const fetchMembers = useServerFn(listTeamMembers);
  const setRole = useServerFn(changeMemberRole);
  const revoke = useServerFn(revokeMemberAccess);
  const [change, setChange] = useState(null);
  const [revoking, setRevoking] = useState(null);

  const query = useQuery({ queryKey: ["admin", "team"], queryFn: () => fetchMembers() });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "team"] });

  const roleMutation = useMutation({
    mutationFn: (payload) => setRole({ data: payload }),
    onSuccess: (member) => {
      setChange(null);
      refresh();
      toast.success(member?.role === "admin" ? "Now an owner" : "Now a team member");
    },
    onError: (error) => toast.error(error?.message || "The role could not be changed."),
  });

  const revokeMutation = useMutation({
    mutationFn: (payload) => revoke({ data: payload }),
    onSuccess: () => {
      setRevoking(null);
      refresh();
      toast.success("Access revoked");
    },
    onError: (error) => toast.error(error?.message || "Access could not be revoked."),
  });

  if (query.isPending) {
    return (
      <p className="flex items-center gap-2 px-5 py-6 text-body text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading team access
      </p>
    );
  }

  if (query.isError) {
    return (
      <p className="px-5 py-6 text-body text-danger">
        The team list could not be loaded. Only an owner can read it.
      </p>
    );
  }

  const members = query.data?.members ?? [];

  if (members.length === 0) {
    return <p className="px-5 py-6 text-body text-muted-foreground">No team members yet.</p>;
  }

  return (
    <>
      <ul>
        {members.map((member) => {
          const label = member.full_name || member.email;
          return (
            <li
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] px-5 py-3.5 last:border-b-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface-2)] text-caption font-medium text-muted-foreground">
                  {initials(member.full_name, member.email)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-label font-medium text-foreground">
                    {label}
                    {member.isSelf ? (
                      <span className="ml-2 text-caption font-normal text-muted-foreground">You</span>
                    ) : null}
                  </p>
                  <p className="truncate text-caption text-muted-foreground">{member.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <RoleBadge level={member.role === "admin" ? "OWNER" : "TEAM_MEMBER"} className="hidden sm:inline-flex" />
                {member.isSelf ? null : (
                  <>
                    <Select
                      value={member.role}
                      onValueChange={(role) =>
                        role === member.role ? null : setChange({ member, role })
                      }
                    >
                      <SelectTrigger
                        aria-label={`Role for ${label}`}
                        className="h-9 w-[150px] rounded-[10px] border-[var(--hairline)] bg-[var(--soft)] text-caption"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">TEAM_MEMBER</SelectItem>
                        <SelectItem value="admin">OWNER</SelectItem>
                      </SelectContent>
                    </Select>
                    <button
                      type="button"
                      onClick={() => setRevoking(member)}
                      className="min-h-[36px] rounded-[10px] border border-[var(--hairline)] px-2.5 text-caption font-medium text-muted-foreground transition-colors hover:bg-[var(--hover)] hover:text-danger"
                    >
                      Revoke
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <RoleChangeDialog
        change={change}
        pending={roleMutation.isPending}
        onCancel={() => setChange(null)}
        onConfirm={() =>
          change && roleMutation.mutate({ userId: change.member.id, role: change.role })
        }
      />
      <RevokeAccessDialog
        member={revoking}
        pending={revokeMutation.isPending}
        onCancel={() => setRevoking(null)}
        onConfirm={() => revoking && revokeMutation.mutate({ userId: revoking.id })}
      />
    </>
  );
}