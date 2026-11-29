import { ROLE_DESCRIPTIONS } from "@/lib/accessPolicy";
import GlassCard from "@/components/ui/glass-card";
import RoleBadge from "@/components/shell/RoleBadge";

export default function RoleDescriptions() {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">What each role can do</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          Two roles, both enforced on the server, not only in the interface.
        </p>
      </header>
      <ul>
        {ROLE_DESCRIPTIONS.map((role) => (
          <li key={role.level} className="border-b border-[var(--hairline)] px-5 py-3.5 last:border-b-0">
            <RoleBadge level={role.level} />
            <p className="mt-2 text-caption leading-relaxed text-muted-foreground">{role.detail}</p>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}