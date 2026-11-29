import GlassCard from "@/components/ui/glass-card";

const METRICS = [
  { label: "Access roles", value: "02", note: "OWNER · TEAM_MEMBER" },
  { label: "Operational records", value: "00", note: "Nothing captured yet" },
  { label: "Anonymous access", value: "DENY", note: "Sign-in required" },
];

export default function FoundationMetrics() {
  return (
    <GlassCard variant="flush">
      <div className="grid grid-cols-1 divide-y divide-[rgba(255,255,255,0.08)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {METRICS.map(({ label, value, note }) => (
          <div key={label} className="px-5 py-4">
            <p className="text-caption uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
            <p className="numeric mt-2 text-[1.75rem] font-semibold leading-none tracking-[-0.02em] text-foreground">
              {value}
            </p>
            <p className="mt-1.5 text-caption text-muted-foreground">{note}</p>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}