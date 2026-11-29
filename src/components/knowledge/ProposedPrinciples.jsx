import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/**
 * Proposed principles live here until the owner approves them: leaving the page
 * discards them, and nothing reaches the knowledge store on its own.
 */
export default function ProposedPrinciples({ candidates, onChange, onApprove, onDiscard, savingId }) {
  if (candidates.length === 0) return null;

  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">Proposed principles</h2>
        <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
          Not saved yet. Edit any wording you want, then approve the ones to keep for this scope.
        </p>
      </header>
      <ul className="divide-y divide-[var(--hairline)]" aria-label="Proposed principles">
        {candidates.map((candidate) => (
          <li key={candidate.id} className="px-5 py-4">
            <Label
              htmlFor={`proposal-${candidate.id}`}
              className="text-caption uppercase tracking-[0.12em] text-muted-foreground"
            >
              Proposed principle
            </Label>
            <Textarea
              id={`proposal-${candidate.id}`}
              value={candidate.principle}
              onChange={(event) => onChange(candidate.id, event.target.value)}
              rows={2}
              maxLength={1000}
              className="mt-1.5 rounded-[10px] border-[var(--hairline)] bg-[var(--surface)]"
            />
            {candidate.rationale && (
              <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
                Why: {candidate.rationale}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => onApprove(candidate)}
                disabled={savingId === candidate.id}
                className="h-11 rounded-[12px]"
              >
                {savingId === candidate.id ? "Saving" : "Approve and save"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onDiscard(candidate.id)}
                className="h-11 rounded-[12px]"
              >
                Discard
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}