import GlassCard from "@/components/ui/glass-card";

const AREAS = [
  { name: "Clients & brands", detail: "The personal-brand businesses the agency builds for." },
  { name: "Content clips", detail: "Long-form sources and the clips cut from them." },
  { name: "Assignments", detail: "Who in the team owns each clip and each stage." },
  { name: "Deliverables", detail: "What ships to the client, and when." },
];

export default function OperationalAreasPanel() {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[rgba(255,255,255,0.08)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">Operational surface</h2>
        <p className="mt-1 text-caption text-muted-foreground">
          The areas this workspace runs on. Each starts empty.
        </p>
      </header>
      <ul>
        {AREAS.map(({ name, detail }) => (
          <li
            key={name}
            className="flex items-start justify-between gap-3 border-b border-[rgba(255,255,255,0.08)] px-5 py-3.5 last:border-b-0"
          >
            <div>
              <p className="text-label font-medium text-foreground">{name}</p>
              <p className="mt-0.5 text-caption leading-relaxed text-muted-foreground">{detail}</p>
            </div>
            <span className="status-neutral shrink-0 rounded-full border px-2.5 py-1 text-caption font-medium">
              No records
            </span>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}