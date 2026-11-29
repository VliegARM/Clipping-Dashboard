import FilterSelect from "@/components/shell/FilterSelect";
import GlassCard from "@/components/ui/glass-card";

const DOMAIN_OPTIONS = [
  { value: "VIDEO", label: "Video ideas and titles" },
  { value: "THUMBNAIL", label: "Thumbnails" },
];

export default function ScopePicker({ domain, target, clients, onDomainChange, onTargetChange, disabled }) {
  const targetOptions = [{ value: "GLOBAL", label: "Global · every client" }].concat(clients);

  return (
    <GlassCard variant="compact">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FilterSelect
          id="knowledge-domain"
          label="What it applies to"
          value={domain}
          onChange={onDomainChange}
          options={DOMAIN_OPTIONS}
          disabled={disabled}
        />
        <FilterSelect
          id="knowledge-target"
          label="Who it applies to"
          value={target}
          onChange={onTargetChange}
          options={targetOptions}
          disabled={disabled}
        />
      </div>
      <p className="mt-3 text-caption leading-relaxed text-muted-foreground">
        Knowledge is only ever read from the scope you pick here. Client knowledge always carries
        that client&apos;s id and is never shared with another client.
      </p>
    </GlassCard>
  );
}