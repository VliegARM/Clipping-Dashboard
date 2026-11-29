import { Check, Lock, LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { ACCESS_LEVELS, accessLevelOf } from "@/lib/accessPolicy";
import RoleBadge from "@/components/shell/RoleBadge";
import GlassCard from "@/components/ui/glass-card";

const MEMBER_ACTIONS = [
  "Read operational records",
  "Run the operational actions allow-listed for the team",
];

const OWNER_ACTIONS = [
  "Create, edit and delete every record",
  "Manage roles and access",
  "Manage integrations and secrets",
  "Change app settings",
];

export default function YourAccessPanel({ user }) {
  const { logout } = useAuth();
  const level = accessLevelOf(user);
  const isOwner = level === ACCESS_LEVELS.OWNER;

  return (
    <GlassCard variant="flush" className="lg:sticky lg:top-20">
      <header className="border-b border-[rgba(255,255,255,0.08)] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-section font-semibold text-foreground">Your access</h2>
          <RoleBadge level={level} />
        </div>
        <p className="mt-2 truncate text-label font-medium text-foreground">
          {user?.full_name || user?.email}
        </p>
        <p className="truncate text-caption text-muted-foreground">{user?.email}</p>
      </header>

      <div className="space-y-4 px-5 py-4">
        <div>
          <p className="text-caption uppercase tracking-[0.14em] text-muted-foreground">You can</p>
          <ul className="mt-2 space-y-1.5">
            {MEMBER_ACTIONS.map((action) => (
              <li key={action} className="flex items-start gap-2 text-body text-foreground">
                <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                <span className="leading-snug">{action}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-[rgba(255,255,255,0.08)] pt-4">
          <p className="text-caption uppercase tracking-[0.14em] text-muted-foreground">Owner only</p>
          <ul className="mt-2 space-y-1.5">
            {OWNER_ACTIONS.map((action) => (
              <li key={action} className="flex items-start gap-2 text-body">
                {isOwner ? (
                  <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <Lock className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
                <span className={isOwner ? "leading-snug text-foreground" : "leading-snug text-muted-foreground"}>
                  {action}
                </span>
              </li>
            ))}
          </ul>
          {!isOwner && (
            <p className="mt-3 text-caption leading-relaxed text-muted-foreground">
              Ask an owner when you need one of these changed.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-[rgba(255,255,255,0.08)] p-3">
        <button
          type="button"
          onClick={() => logout()}
          className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[12px] border border-[rgba(255,255,255,0.08)] bg-white/[0.03] px-3 text-label font-medium text-muted-foreground transition-colors hover:bg-white/[0.07] hover:text-foreground"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </GlassCard>
  );
}