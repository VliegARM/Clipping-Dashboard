import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import FilterSelect from "@/components/shell/FilterSelect";
import { approveKnowledgeEntry, extractKnowledgeCandidates } from "@/lib/ideation-fns";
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
                {entry.scope === "CLIENT_TITLES"
                  ? "Titles · "
                  : entry.scope === "CLIENT_IDEAS"
                    ? "Ideas · "
                    : ""}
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
 * Approved knowledge, plus the owner-only review step. Extracted principles are
 * held in this component only: closing the page discards them, and nothing is
 * written to KnowledgeEntry without an explicit approve action.
 */
export default function KnowledgePanel({
  thread,
  globalKnowledge,
  titlesKnowledge,
  ideasKnowledge,
  canTrain,
  onSaved,
}) {
  const [candidates, setCandidates] = useState([]);
  const [extracting, setExtracting] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState(null);
  const extract = useServerFn(extractKnowledgeCandidates);
  const approve = useServerFn(approveKnowledgeEntry);

  const defaultScope = thread?.clientId ? "CLIENT_IDEAS" : "VIDEO_GLOBAL";

  useEffect(() => {
    setCandidates([]);
    setError(null);
  }, [thread?.id]);

  const scopeOptions = thread?.clientId
    ? [
        { value: "CLIENT_IDEAS", label: `Client ideas · ${thread.clientName ?? "this client"}` },
        { value: "VIDEO_GLOBAL", label: "Global video knowledge" },
      ]
    : [{ value: "VIDEO_GLOBAL", label: "Global video knowledge" }];

  async function handleExtract() {
    if (!thread?.id) return;
    setExtracting(true);
    setError(null);
    try {
      const result = await extract({ data: { threadId: thread.id } });
      setCandidates(
        (result?.candidates ?? []).map((candidate) => ({ ...candidate, scope: defaultScope })),
      );
      if ((result?.candidates ?? []).length === 0) {
        toast("Nothing to approve", {
          description: "This thread did not support any principle that could be reused.",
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
      await approve({
        data: { threadId: thread.id, scope: candidate.scope, principle },
      });
      setCandidates((previous) => previous.filter((item) => item.id !== candidate.id));
      toast.success("Principle approved", {
        description:
          candidate.scope === "VIDEO_GLOBAL"
            ? "Saved to global video knowledge."
            : "Saved to this client's idea knowledge.",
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
          Approved principles are what generation may use. Chat and generated replies stay separate
          from them until the owner approves a principle here.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 px-5 py-4 sm:grid-cols-2">
        <ApprovedList
          title="Global video knowledge"
          entries={globalKnowledge}
          empty="No global video knowledge approved yet."
        />
        {thread?.clientId ? (
          <>
            <ApprovedList
              title={`Client title knowledge · ${thread.clientName ?? "client"}`}
              entries={titlesKnowledge}
              empty="No approved title knowledge for this client yet."
            />
            <ApprovedList
              title={`Client idea knowledge · ${thread.clientName ?? "client"}`}
              entries={ideasKnowledge}
              empty="No approved idea knowledge for this client yet."
            />
          </>
        ) : (
          <section>
            <h3 className="text-label font-semibold text-foreground">Client knowledge</h3>
            <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
              This thread has no client, so only global video knowledge applies. Client knowledge is
              never shared across clients.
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
                disabled={extracting || !thread?.id}
                className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {extracting ? "Reviewing thread" : "Review this thread for training"}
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
                      htmlFor={`principle-${candidate.id}`}
                      className="text-caption uppercase tracking-[0.12em] text-muted-foreground"
                    >
                      Proposed principle
                    </Label>
                    <Textarea
                      id={`principle-${candidate.id}`}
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
                        id={`scope-${candidate.id}`}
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