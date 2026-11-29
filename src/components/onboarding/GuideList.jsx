import GlassCard from "@/components/ui/glass-card";
import { ONBOARDING_STEPS } from "@/lib/onboarding";

/** The written guide, in the order the agency works through onboarding. */
export default function GuideList() {
  return (
    <ol className="space-y-3">
      {ONBOARDING_STEPS.map((step, index) => (
        <li key={step.title}>
          <GlassCard variant="compact">
            <div className="flex items-start gap-3">
              <span
                className="numeric mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--soft)] text-caption font-semibold text-foreground"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <h3 className="text-card font-semibold text-foreground">{step.title}</h3>
                <p className="mt-1 text-body leading-relaxed text-muted-foreground">
                  {step.summary}
                </p>
                <ul className="mt-2 space-y-1">
                  {step.points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-2 text-caption leading-relaxed text-muted-foreground"
                    >
                      <span aria-hidden="true">·</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </GlassCard>
        </li>
      ))}
    </ol>
  );
}