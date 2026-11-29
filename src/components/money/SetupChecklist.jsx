import { Link } from "@tanstack/react-router";
import GlassCard from "@/components/ui/glass-card";

const STEPS = [
  {
    title: "Add your first client",
    body: "Clients hold the plan, fees and channel details every money figure reads from.",
    to: "/clients",
    cta: "Open Clients",
  },
  {
    title: "Set the monthly fee",
    body: "MRR and gross delivery margin come from this number. Left empty, a client is excluded rather than counted as zero.",
    to: "/clients",
    cta: "Open Clients",
  },
  {
    title: "Record the setup and monthly payments",
    body: "Each fee becomes a Payment with a due date, which drives collection rate and overdue.",
    to: "/clients",
    cta: "Open Clients",
  },
  {
    title: "Assign the team who deliver it",
    body: "Active team members' monthly cost is what gross delivery margin subtracts from revenue.",
    to: "/team",
    cta: "Open Team",
  },
];

export default function SetupChecklist() {
  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">Set up your money view</h2>
        <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
          Nothing is being tracked yet. These four steps fill this page from records you already own.
        </p>
      </header>

      <ol className="divide-y divide-[var(--hairline)]">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:gap-4">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--soft)] text-caption font-semibold text-foreground"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-body font-medium text-foreground">{step.title}</p>
              <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </div>
            <Link
              to={step.to}
              className="inline-flex min-h-[32px] shrink-0 items-center text-caption text-foreground underline underline-offset-2"
            >
              {step.cta}
            </Link>
          </li>
        ))}
      </ol>
    </GlassCard>
  );
}