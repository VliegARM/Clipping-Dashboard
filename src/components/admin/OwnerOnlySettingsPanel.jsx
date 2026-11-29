import { Lock } from "lucide-react";
import { CONFIG_RULES } from "@/lib/configPolicy";
import GlassCard from "@/components/ui/glass-card";

export default function OwnerOnlySettingsPanel() {
  return (
    <GlassCard variant="flush">
      <header className="flex items-center gap-2 border-b border-[var(--hairline)] px-5 py-4">
        <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
        <div>
          <h2 className="text-section font-semibold text-foreground">Owner-only settings</h2>
          <p className="mt-1 text-caption text-muted-foreground">
            No team member can read or change these.
          </p>
        </div>
      </header>
      <ul>
        {CONFIG_RULES.map(({ label, detail }) => (
          <li
            key={label}
            className="border-b border-[var(--hairline)] px-5 py-3.5 last:border-b-0"
          >
            <p className="text-label font-medium text-foreground">{label}</p>
            <p className="mt-0.5 text-caption leading-relaxed text-muted-foreground">{detail}</p>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}