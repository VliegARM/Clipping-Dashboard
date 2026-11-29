import { cn } from "@/lib/utils";
import { POLICY_SCOPES } from "@/lib/accessPolicy";
import GlassCard from "@/components/ui/glass-card";

const RULES = {
  authenticated: { label: "Allowed", className: "status-success" },
  members: { label: "Allow-listed", className: "status-info" },
  owner: { label: "Owner only", className: "status-primary" },
  denied: { label: "Denied", className: "status-danger" },
};

function Rule({ value }) {
  const rule = RULES[value] ?? RULES.denied;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-caption font-medium",
        rule.className,
      )}
    >
      {rule.label}
    </span>
  );
}

export default function AccessPolicyPanel() {
  return (
    <GlassCard variant="flush">
      <header className="flex items-center justify-between gap-3 border-b border-[rgba(255,255,255,0.08)] px-5 py-4">
        <div>
          <h2 className="text-section font-semibold text-foreground">Access policy</h2>
          <p className="mt-1 text-caption text-muted-foreground">
            App-wide baseline applied to every operational record.
          </p>
        </div>
        <span className="status-success shrink-0 rounded-full border px-2.5 py-1 text-caption font-medium">
          In force
        </span>
      </header>

      <div className="hidden grid-cols-[1.6fr_1fr_1fr] gap-3 border-b border-[rgba(255,255,255,0.08)] px-5 py-2 text-caption uppercase tracking-[0.12em] text-muted-foreground sm:grid">
        <span>Scope</span>
        <span>Read</span>
        <span>Create · edit · delete</span>
      </div>

      <ul>
        {POLICY_SCOPES.map(({ scope, note, read, write }) => (
          <li
            key={scope}
            className="grid gap-2 border-b border-[rgba(255,255,255,0.08)] px-5 py-3.5 last:border-b-0 sm:grid-cols-[1.6fr_1fr_1fr] sm:items-center sm:gap-3"
          >
            <div>
              <p className="text-label font-medium text-foreground">{scope}</p>
              <p className="mt-0.5 text-caption leading-relaxed text-muted-foreground">{note}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-caption uppercase tracking-[0.12em] text-muted-foreground sm:hidden">
                Read
              </span>
              <Rule value={read} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-caption uppercase tracking-[0.12em] text-muted-foreground sm:hidden">
                Write
              </span>
              <Rule value={write} />
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}