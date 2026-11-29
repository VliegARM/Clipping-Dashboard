import GlassCard from "@/components/ui/glass-card";
import { relativeTime } from "@/lib/dates";

function Ideas({ ideas }) {
  return (
    <ol className="divide-y divide-[var(--hairline)]" aria-label="Generated ideas">
      {ideas.map((idea, index) => (
        <li key={`${idea.angle}-${index}`} className="px-5 py-4">
          <h3 className="text-card font-semibold text-foreground">{idea.angle}</h3>
          <dl className="mt-2 space-y-2">
            <div>
              <dt className="text-caption font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Hook
              </dt>
              <dd className="mt-0.5 text-body leading-relaxed text-foreground">{idea.hook}</dd>
            </div>
            <div>
              <dt className="text-caption font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Audience promise
              </dt>
              <dd className="mt-0.5 text-body leading-relaxed text-foreground">
                {idea.audiencePromise}
              </dd>
            </div>
            <div>
              <dt className="text-caption font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Why it fits
              </dt>
              <dd className="mt-0.5 text-caption leading-relaxed text-muted-foreground">
                {idea.rationale}
              </dd>
            </div>
            {idea.missingInput && (
              <div>
                <dt className="text-caption font-medium uppercase tracking-[0.12em] text-warning">
                  Missing input
                </dt>
                <dd className="mt-0.5 text-caption leading-relaxed text-muted-foreground">
                  {idea.missingInput}
                </dd>
              </div>
            )}
          </dl>
        </li>
      ))}
    </ol>
  );
}

function Titles({ groups }) {
  return (
    <div className="divide-y divide-[var(--hairline)]" aria-label="Generated titles">
      {groups.map((group, index) => (
        <section key={`${group.uploadTitle}-${index}`} className="px-5 py-4">
          <h3 className="text-card font-semibold text-foreground">{group.uploadTitle}</h3>
          <ol className="mt-2 space-y-1.5">
            {group.titles.map((title, titleIndex) => (
              <li key={`${title}-${titleIndex}`} className="text-body leading-relaxed text-foreground">
                {title}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/** The newest saved batch for the chosen mode. It is a draft, never knowledge. */
export default function GeneratedResults({ mode, batch }) {
  const ideas = batch?.payload?.ideas ?? [];
  const groups = batch?.payload?.groups ?? [];
  const count = mode === "TITLES" ? groups.length : ideas.length;
  const unit = mode === "TITLES" ? "upload" : "idea";

  return (
    <GlassCard variant="flush">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline)] px-5 py-4">
        <div>
          <h2 className="text-section font-semibold text-foreground">
            {mode === "TITLES" ? "Generated titles" : "Generated ideas"}
          </h2>
          <p className="mt-1 text-caption text-muted-foreground">
            {batch
              ? `Saved ${relativeTime(batch.createdAt)} · ${count} ${unit}${count === 1 ? "" : "s"}`
              : "Nothing generated yet"}
          </p>
        </div>
        <p className="text-caption text-muted-foreground">
          Drafts, kept separate from approved knowledge.
        </p>
      </header>

      {count === 0 ? (
        <div className="px-5 py-6">
          <p className="text-body font-medium text-foreground">
            {mode === "TITLES" ? "No titles generated yet" : "No ideas generated yet"}
          </p>
          <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
            {mode === "TITLES"
              ? "Write what the titles should lean into, then press Generate titles. Three alternatives are written for up to five of this client's long-form uploads, grouped by the original upload."
              : "Write what you want ideas about, then press Generate ideas. Each idea comes back with an angle, a hook, an audience promise and the reasoning behind it."}
          </p>
        </div>
      ) : mode === "TITLES" ? (
        <Titles groups={groups} />
      ) : (
        <Ideas ideas={ideas} />
      )}
    </GlassCard>
  );
}