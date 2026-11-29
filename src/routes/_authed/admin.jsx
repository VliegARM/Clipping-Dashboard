import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ACCESS_LEVELS, accessLevelOf } from "@/lib/accessPolicy";
import InviteMemberForm from "@/components/admin/InviteMemberForm";
import TeamAccessList from "@/components/admin/TeamAccessList";
import OwnerOnlySettingsPanel from "@/components/admin/OwnerOnlySettingsPanel";
import RoleDescriptions from "@/components/admin/RoleDescriptions";
import GlassCard from "@/components/ui/glass-card";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({
    meta: [
      { title: "Access & roles · Agency Admin" },
      { name: "description", content: "Owner-only management of team access, roles and app settings." },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = useAuth();
  const isOwner = accessLevelOf(user) === ACCESS_LEVELS.OWNER;

  if (!isOwner) {
    return (
      <GlassCard className="mx-auto max-w-lg text-center">
        <ShieldAlert className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden="true" />
        <h1 className="mt-3 text-section font-semibold text-foreground">Owner access required</h1>
        <p className="mt-2 text-body leading-relaxed text-muted-foreground">
          Roles, settings, integrations and secrets are held by the owner. Ask an owner if you need
          something changed here.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] px-4 text-label font-medium text-foreground transition-colors hover:bg-[var(--hover)]"
        >
          Back to overview
        </Link>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-caption uppercase tracking-[0.16em] text-muted-foreground">
          Training build · Administration
        </p>
        <h1 className="mt-2 text-title font-semibold text-foreground">Access &amp; roles</h1>
        <p className="mt-2 max-w-2xl text-body leading-relaxed text-muted-foreground">
          Two access levels run this workspace: OWNER holds full administration, TEAM_MEMBER uses
          the operational pages only.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-5">
          <GlassCard variant="flush">
            <header className="border-b border-[var(--hairline)] px-5 py-4">
              <h2 className="text-section font-semibold text-foreground">Team access</h2>
              <p className="mt-1 text-caption text-muted-foreground">
                Everyone who can sign in to this app. Change a role or revoke access here.
              </p>
            </header>
            <TeamAccessList />
          </GlassCard>
          <RoleDescriptions />
        </div>

        <div className="space-y-5 lg:sticky lg:top-20">
          <GlassCard variant="flush">
            <header className="border-b border-[var(--hairline)] px-5 py-4">
              <h2 className="text-section font-semibold text-foreground">Invite a team member</h2>
              <p className="mt-1 text-caption text-muted-foreground">
                They receive an email invitation to join this app.
              </p>
            </header>
            <div className="px-5 py-4">
              <InviteMemberForm />
            </div>
          </GlassCard>
          <OwnerOnlySettingsPanel />
        </div>
      </div>
    </div>
  );
}