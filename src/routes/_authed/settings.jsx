import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ACCESS_LEVELS, accessLevelOf } from "@/lib/accessPolicy";
import { NAV_ITEMS } from "@/lib/navigation";
import GlassCard from "@/components/ui/glass-card";
import IntegrationSettings from "@/components/integrations/IntegrationSettings";
import OwnerOnlySettingsPanel from "@/components/admin/OwnerOnlySettingsPanel";
import GoLivePanel from "@/components/admin/GoLivePanel";

const page = NAV_ITEMS[11];

export const Route = createFileRoute("/_authed/settings")({
  head: () => ({
    meta: [
      { title: "Settings · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const isOwner = accessLevelOf(user) === ACCESS_LEVELS.OWNER;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-title font-semibold text-foreground">{page.label}</h1>
        <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">{page.purpose}</p>
      </header>

      {isOwner ? (
        <>
          <IntegrationSettings />
          <GoLivePanel />
          <OwnerOnlySettingsPanel />
        </>
      ) : (
        <GlassCard className="mx-auto max-w-lg text-center">
          <ShieldAlert className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 text-section font-semibold text-foreground">Owner access required</h2>
          <p className="mt-2 text-body leading-relaxed text-muted-foreground">
            Integrations, secrets and app settings are held by the owner. Ask an owner if something
            needs changing here.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] px-4 text-label font-medium text-foreground transition-colors hover:bg-[var(--hover)]"
          >
            Back to overview
          </Link>
        </GlassCard>
      )}
    </div>
  );
}