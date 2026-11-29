import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import FilterSelect from "@/components/shell/FilterSelect";
import { approveThumbnailKnowledge, extractThumbnailKnowledge } from "@/lib/thumbnail-fns";
import { relativeTime } from "@/lib/dates";

function ApprovedList({ title, entries, empty }) {
  return (
    <section>
      <h3 className="text-label font-semibold text-foreground">
        {title} <span className="text-caption font-normal text-muted-foreground">({entries.length})</span>
      </h3>
      {entries.length === 0 ? (
        <p className="mt-1 text-caption leading-relaxed text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] px-3 py-2"
            >
              <p className="text-caption leading-relaxed text-foreground">{entry.principle}</p>
              <p className="mt-1 text-caption text-muted-foreground">
                Approved {relativeTime(entry.timestamp)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Approved thumbnail knowledge, plus the owner-only review step. Extracted principles
 * live in this component only: leaving the page discards them, and nothing is written
 * to KnowledgeEntry without an explicit approve action.
 */
export default function KnowledgePanel({
  session,
  globalKnowledge,
  clientKnowledge,
  canTrain,
  onSaved,
}) {
  const [candidates, setCandidates] = useState([]);
  const [extracting, setExtracting] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState(null);
  const extract = useServerFn(extractThumbnailKnowledge);
  const approve = useServerFn(approveThumbnailKnowledge);

  const defaultScope = session?.clientId ? "CLIENT_THUMBNAILS" : "THUMBNAIL_GLOBAL";

  useEffect(() => {
    setCandidates([]);
    setError(null);
  }, [session?.id]);

  const scopeOptions = session?.clientId
    ? [
        { value: "CLIENT_THUMBNAILS", label: `Client thumbnails · ${session.clientName ?? "this client"}` },
        { value: "THUMBNAIL_GLOBAL", label: "Global thumbnail knowledge" },
      ]
    : [{ value: "THUMBNAIL_GLOBAL", label: "Global thumbnail knowledge" }];

  async function handleExtract() {
    if (!session?.id || extracting) return;
    setExtracting(true);
    setError(null);
    try {
      const result = await extract({ data: { sessionId: session.id } });
      const found = result?.candidates ?? [];
      setCandidates(found.map((candidate) => ({ ...candidate, scope: defaultScope })));
      if (found.length === 0) {
        toast("Nothing to approve", {
          description: "This session did not support any principle that could be reused.",
        });
      }
    } catch (extractError) {
      setError(extractError?.message || "The review could not be prepared. Nothing was saved.");
    } finally {
      setExtracting(false);
    }
  }

  async function handleApprove(candidate) {
    const principle = candidate.principle.trim();
    if (!principle) {
      setError("A principle cannot be empty.");
      return;
    }
    setSavingId(candidate.id);
    setError(null);
    try {
      await approve({ data: { sessionId: session.id, scope: candidate.scope, principle } });
      setCandidates((previous) => previous.filter((item) => item.id !== candidate.id));
      toast.success("Principle approved", {
        description:
          candidate.scope === "THUMBNAIL_GLOBAL"
            ? "Saved to global thumbnail knowledge."
            : "Saved to this client's thumbnail knowledge.",
      });
      onSaved?.();
    } catch (approveError) {
      setError(approveError?.message || "The principle could not be saved. Nothing was changed.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <GlassCard variant="flush">
      <header className="border-b border-[var(--hairline)] px-5 py-4">
        <h2 className="text-section font-semibold text-foreground">Knowledge</h2>
        <p className="mt-1 max-w-prose text-caption leading-relaxed text-muted-foreground">
          Approved principles are what generation may use. Chat and generated concepts stay
          separate from them until the owner approves a principle here.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 px-5 py-4 sm:grid-cols-2">
        <ApprovedList
          title="Global thumbnail knowledge"
          entries={globalKnowledge}
          empty="No global thumbnail knowledge approved yet."
        />
        {session?.clientId ? (
          <ApprovedList
            title={`Client thumbnail knowledge · ${session.clientName ?? "client"}`}
            entries={clientKnowledge}
            empty="No approved thumbnail knowledge for this client yet."
          />
        ) : (
          <section>
            <h3 className="text-label font-semibold text-foreground">Client thumbnail knowledge</h3>
            <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
              This session&apos;s client record is no longer available, so only global thumbnail
              knowledge applies. Client knowledge is never shared across clients.
            </p>
          </section>
        )}
      </div>

      <div className="border-t border-[var(--hairline)] px-5 py-4">
        {canTrain ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleExtract}
                disabled={extracting || !session?.id}
                className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {extracting ? "Reviewing session" : "Review this session for training"}
              </Button>
              <p className="text-caption text-muted-foreground">
                Proposes principles only. Nothing is saved until you approve each one.
              </p>
            </div>

            {error && (
              <p role="alert" className="mt-2 text-caption leading-relaxed text-danger">
                {error}
              </p>
            )}

            {candidates.length > 0 && (
              <ul className="mt-4 space-y-3" aria-label="Proposed principles">
                {candidates.map((candidate) => (
                  <li
                    key={candidate.id}
                    className="rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] p-3"
                  >
                    <Label
                      htmlFor={`thumb-principle-${candidate.id}`}
                      className="text-caption uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Proposed principle
                    </Label>
                    <Textarea
                      id={`thumb-principle-${candidate.id}`}
                      value={candidate.principle}
                      onChange={(event) =>
                        setCandidates((previous) =>
                          previous.map((item) =>
                            item.id === candidate.id
                              ? { ...item, principle: event.target.value }
                              : item,
                          ),
                        )
                      }
                      rows={2}
                      maxLength={1000}
                      className="mt-1.5 rounded-[10px] border-[var(--hairline)] bg-[var(--surface)]"
                    />
                    {candidate.rationale && (
                      <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
                        Why: {candidate.rationale}
                      </p>
                    )}
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
                      <FilterSelect
                        id={`thumb-scope-${candidate.id}`}
                        label="Save to"
                        value={candidate.scope}
                        onChange={(scope) =>
                          setCandidates((previous) =>
                            previous.map((item) =>
                              item.id === candidate.id ? { ...item, scope } : item,
                            ),
                          )
                        }
                        options={scopeOptions}
                      />
                      <Button
                        type="button"
                        onClick={() => handleApprove(candidate)}
                        disabled={savingId === candidate.id}
                        className="h-11 rounded-[12px]"
                      >
                        {savingId === candidate.id ? "Saving" : "Approve and save"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() =>
                          setCandidates((previous) =>
                            previous.filter((item) => item.id !== candidate.id),
                          )
                        }
                        className="h-11 rounded-[12px]"
                      >
                        Discard
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="text-caption leading-relaxed text-muted-foreground">
            Only the owner can approve knowledge. Everything listed above is already approved.
          </p>
        )}
      </div>
    </GlassCard>
  );
}