import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { NAV_ITEMS } from "@/lib/navigation";
import { readableError } from "@/lib/errors";
import {
  listKnowledgeOverview,
  proposeKnowledgePrinciples,
  saveKnowledgePrinciple,
} from "@/lib/knowledge-fns";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import ScopePicker from "@/components/knowledge/ScopePicker";
import KnowledgeComposer from "@/components/knowledge/KnowledgeComposer";
import ProposedPrinciples from "@/components/knowledge/ProposedPrinciples";
import KnowledgeHistory from "@/components/knowledge/KnowledgeHistory";

const page = NAV_ITEMS[7];

export const Route = createFileRoute("/_authed/knowledge")({
  head: () => ({
    meta: [
      { title: "Teach the AI · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: KnowledgePage,
});

/** The stored scope for a chosen domain and target: global, or the client's own scope. */
const SCOPE_OF = {
  VIDEO: { GLOBAL: "VIDEO_GLOBAL", CLIENT: "CLIENT_IDEAS" },
  THUMBNAIL: { GLOBAL: "THUMBNAIL_GLOBAL", CLIENT: "CLIENT_THUMBNAILS" },
};

const labelFor = (scope, clientName) => {
  if (scope === "VIDEO_GLOBAL") return "global video knowledge";
  if (scope === "THUMBNAIL_GLOBAL") return "global thumbnail knowledge";
  const who = clientName ?? "this client";
  return scope === "CLIENT_IDEAS" ? `${who}'s video knowledge` : `${who}'s thumbnail knowledge`;
};

function KnowledgePage() {
  const [domain, setDomain] = useState("VIDEO");
  const [target, setTarget] = useState("GLOBAL");
  const [note, setNote] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [busy, setBusy] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState(null);
  const queryClient = useQueryClient();

  const listFn = useServerFn(listKnowledgeOverview);
  const saveFn = useServerFn(saveKnowledgePrinciple);
  const proposeFn = useServerFn(proposeKnowledgePrinciples);

  const scope = SCOPE_OF[domain][target === "GLOBAL" ? "GLOBAL" : "CLIENT"];
  const clientId = target === "GLOBAL" ? undefined : target;

  const overview = useQuery({
    queryKey: ["knowledge", scope, clientId ?? "global"],
    queryFn: () => listFn({ data: { scope, clientId } }),
    // The scope list and its knowledge are read fresh: a client added a moment ago
    // must be selectable, and an approval must show on the next visit.
    staleTime: 0,
  });

  const clients = overview.data?.clients ?? [];
  const clientName = overview.data?.clientName ?? null;
  const canTrain = overview.data?.canTrain === true;
  const scopeLabel = labelFor(scope, clientName);
  const entries = overview.data?.entries ?? [];
  const total = overview.data?.counts?.[scope] ?? entries.length;

  // Proposals belong to the scope they were drafted for.
  useEffect(() => {
    setCandidates([]);
    setError(null);
  }, [scope, clientId]);

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["knowledge"] });
    // Read the scope back straight away, so a saved principle is on screen at once.
    await overview.refetch();
  }

  async function handleSend() {
    const principle = note.trim();
    if (!principle || busy || savingId) return;
    setBusy("send");
    setError(null);
    try {
      await saveFn({ data: { scope, clientId, principle, note: principle } });
      setNote("");
      toast.success("Knowledge saved", {
        description: `Generation for ${scopeLabel} will use it.`,
      });
      await refresh();
    } catch (sendError) {
      setError(readableError(sendError, "The principle could not be saved. Nothing was changed."));
    } finally {
      setBusy(null);
    }
  }

  async function handlePropose() {
    const text = note.trim();
    if (!text || busy || savingId) return;
    setBusy("propose");
    setError(null);
    try {
      const result = await proposeFn({ data: { scope, clientId, note: text } });
      const found = result?.candidates ?? [];
      setCandidates(found);
      if (found.length === 0) {
        toast("Nothing to propose", {
          description: "The note did not hold a principle that could be reused. Nothing was saved.",
        });
      }
    } catch (proposeError) {
      setError(readableError(proposeError, "Principles could not be proposed. Nothing was saved."));
    } finally {
      setBusy(null);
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
      await saveFn({ data: { scope, clientId, principle, note: note.trim() || undefined } });
      setCandidates((previous) => previous.filter((item) => item.id !== candidate.id));
      toast.success("Principle approved", { description: `Saved to ${scopeLabel}.` });
      await refresh();
    } catch (approveError) {
      setError(readableError(approveError, "The principle could not be saved. Nothing was changed."));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-title font-semibold text-foreground">Teach the AI how your agency thinks</h1>
        <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">{page.purpose}</p>
      </header>

      {overview.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">The knowledge store could not be loaded.</p>
          <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            {overview.error?.message || "The request failed. Nothing was changed."}
          </p>
          <Button
            variant="outline"
            onClick={() => overview.refetch()}
            className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Retry
          </Button>
        </GlassCard>
      ) : (
        <>
          <ScopePicker
            domain={domain}
            target={target}
            clients={clients}
            onDomainChange={setDomain}
            onTargetChange={setTarget}
            disabled={Boolean(busy) || savingId !== null}
          />

          {overview.isPending ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-busy="true">
              <GlassCard variant="compact">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="mt-3 h-24 w-full" />
              </GlassCard>
              <GlassCard variant="compact">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="mt-3 h-16 w-full" />
              </GlassCard>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
              <div className="space-y-4">
                {canTrain ? (
                  <KnowledgeComposer
                    value={note}
                    onChange={setNote}
                    onSend={handleSend}
                    onPropose={handlePropose}
                    busy={busy}
                    error={error}
                    scopeLabel={scopeLabel}
                  />
                ) : (
                  <GlassCard>
                    <p className="text-body font-medium text-foreground">Read only</p>
                    <p className="mt-1 text-caption leading-relaxed text-muted-foreground">
                      Only the owner can change what the AI is taught. Everything listed beside this
                      is approved knowledge for {scopeLabel}.
                    </p>
                    {error && (
                      <p role="alert" className="mt-2 text-caption leading-relaxed text-danger">
                        {error}
                      </p>
                    )}
                  </GlassCard>
                )}

                <ProposedPrinciples
                  candidates={candidates}
                  onChange={(id, value) =>
                    setCandidates((previous) =>
                      previous.map((item) => (item.id === id ? { ...item, principle: value } : item)),
                    )
                  }
                  onApprove={handleApprove}
                  onDiscard={(id) => setCandidates((previous) => previous.filter((item) => item.id !== id))}
                  savingId={savingId}
                />
              </div>

              <KnowledgeHistory entries={entries} total={total} scopeLabel={scopeLabel} />
            </div>
          )}
        </>
      )}
    </div>
  );
}