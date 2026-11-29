import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { can } from "@/lib/accessPolicy";
import { NAV_ITEMS } from "@/lib/navigation";
import { readableError } from "@/lib/errors";
import {
  generateIdeaSuggestions,
  generateTitleSuggestions,
  getIdeationThread,
  listIdeationOverview,
  postIdeationMessage,
} from "@/lib/ideation-fns";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import NewThreadDialog from "@/components/ideation/NewThreadDialog";
import ThreadList from "@/components/ideation/ThreadList";
import MessageList from "@/components/ideation/MessageList";
import Composer from "@/components/ideation/Composer";
import GeneratedResults from "@/components/ideation/GeneratedResults";
import ModeSwitch from "@/components/ideation/ModeSwitch";
import KnowledgePanel from "@/components/ideation/KnowledgePanel";
import EmptyIdeas from "@/components/ideation/EmptyIdeas";

const page = NAV_ITEMS[5];

export const Route = createFileRoute("/_authed/ideation")({
  head: () => ({
    meta: [
      { title: "Ideation · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: IdeationPage,
});

function IdeationPage() {
  const { user } = useAuth();
  const canTrain = can(user, "operations.write");
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState("IDEAS");
  const [composer, setComposer] = useState("");
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [lastRequest, setLastRequest] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const overviewFn = useServerFn(listIdeationOverview);
  const threadFn = useServerFn(getIdeationThread);
  const sendFn = useServerFn(postIdeationMessage);
  const ideasFn = useServerFn(generateIdeaSuggestions);
  const titlesFn = useServerFn(generateTitleSuggestions);

  const overview = useQuery({
    queryKey: ["ideation", "overview"],
    queryFn: () => overviewFn(),
  });

  const threads = overview.data?.threads ?? [];
  const activeId = selectedId ?? threads[0]?.id ?? null;

  const threadQuery = useQuery({
    queryKey: ["ideation", "thread", activeId],
    queryFn: () => threadFn({ data: { threadId: activeId } }),
    enabled: Boolean(activeId),
  });

  const detail = threadQuery.data;
  const thread = detail?.thread ?? null;
  const sourcesNote = describeSources(
    detail,
    thread,
    overview.data?.globalKnowledge?.length ?? 0,
    mode,
  );

  async function refreshAll() {
    // Mark every ideas query stale, then read the two on screen once, so a saved
    // note or a generated batch appears without a reload or a double fetch.
    await queryClient.invalidateQueries({ queryKey: ["ideation"], refetchType: "none" });
    await Promise.all([overview.refetch(), activeId ? threadQuery.refetch() : null]);
  }

  async function handleSend() {
    const content = composer.trim();
    if (!content || !activeId || busy) return;
    setBusy("send");
    setError(null);
    try {
      await sendFn({ data: { threadId: activeId, content } });
      setComposer("");
      await refreshAll();
    } catch (sendError) {
      setError(readableError(sendError, "The note could not be saved."));
    } finally {
      setBusy(null);
    }
  }

  /** One paid generation at a time, only ever from an explicit operator action. */
  async function runGeneration(request, targetMode) {
    if (!request || !activeId || busy) return;
    setBusy("generate");
    setError(null);
    setLastRequest({ request, mode: targetMode });
    try {
      const generate = targetMode === "TITLES" ? titlesFn : ideasFn;
      const result = await generate({ data: { threadId: activeId, content: request } });
      setComposer("");
      setLastRequest(null);
      // Show the new batch and its note at once, then read everything back.
      if (result?.batch) {
        queryClient.setQueryData(["ideation", "thread", activeId], (previous) =>
          previous
            ? {
                ...previous,
                batches: { ...previous.batches, [targetMode]: result.batch },
                messages: result.message
                  ? [...(previous.messages ?? []), result.message]
                  : previous.messages,
              }
            : previous,
        );
      }
      await refreshAll();
    } catch (generateError) {
      setError(
        readableError(
          generateError,
          "The generation failed. Nothing was saved and the previous results are unchanged.",
        ),
      );
    } finally {
      setBusy(null);
    }
  }

  function handleGenerate() {
    runGeneration(composer.trim(), mode);
  }

  function handleRetry() {
    if (lastRequest) runGeneration(lastRequest.request, lastRequest.mode);
  }

  async function handleCreated(created) {
    setDialogOpen(false);
    setSelectedId(created.id);
    await refreshAll();
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-title font-semibold text-foreground">Ideation</h1>
          <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
            {page.purpose}
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="h-11 shrink-0 rounded-[12px]">
          New thread
        </Button>
      </header>

      {overview.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">The ideas workspace could not be loaded.</p>
          <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            {overview.error?.message || "The request failed. Your saved threads are unchanged."}
          </p>
          <Button
            variant="outline"
            onClick={() => overview.refetch()}
            className="mt-3 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            Retry
          </Button>
        </GlassCard>
      ) : overview.isPending ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)]" aria-busy="true">
          <GlassCard variant="compact">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-3 h-10 w-full" />
            <Skeleton className="mt-2 h-10 w-full" />
          </GlassCard>
          <GlassCard variant="compact">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="mt-3 h-24 w-full" />
            <Skeleton className="mt-2 h-24 w-full" />
          </GlassCard>
        </div>
      ) : threads.length === 0 ? (
        <EmptyIdeas onCreate={() => setDialogOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          <ThreadList threads={threads} selectedId={activeId} onSelect={setSelectedId} />

          <div className="space-y-4">
            {threadQuery.isPending ? (
              <GlassCard variant="compact" aria-busy="true">
                <Skeleton className="h-5 w-56" />
                <Skeleton className="mt-3 h-24 w-full" />
              </GlassCard>
            ) : !thread ? (
              <GlassCard className="text-center">
                <p className="text-body font-medium text-foreground">This thread is not available</p>
                <p className="mt-1 text-caption text-muted-foreground">
                  It may have been archived. Pick another thread from the saved history.
                </p>
              </GlassCard>
            ) : (
              <>
                <MessageList thread={thread} messages={detail?.messages ?? []} />
                <ModeSwitch mode={mode} onChange={setMode} disabled={busy !== null} />
                <GeneratedResults mode={mode} batch={detail?.batches?.[mode] ?? null} />
                <Composer
                  mode={mode}
                  value={composer}
                  onChange={setComposer}
                  onSend={handleSend}
                  onGenerate={handleGenerate}
                  onRetry={error && lastRequest ? handleRetry : null}
                  busy={busy}
                  error={error}
                  sourcesNote={sourcesNote}
                />
                <KnowledgePanel
                  thread={thread}
                  globalKnowledge={overview.data?.globalKnowledge ?? []}
                  titlesKnowledge={detail?.titlesKnowledge ?? []}
                  ideasKnowledge={detail?.ideasKnowledge ?? []}
                  canTrain={canTrain}
                  onSaved={refreshAll}
                />
              </>
            )}
          </div>
        </div>
      )}

      <NewThreadDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        clients={overview.data?.clients ?? []}
        onCreated={handleCreated}
      />
    </div>
  );
}

/** Spells out what the next generation reads, so the sources are never a mystery. */
function describeSources(detail, thread, globalCount, mode) {
  if (!detail?.sources) return null;
  const {
    titlesPrinciples = 0,
    ideasPrinciples = 0,
    strategyRows = 0,
    longFormUploads = [],
  } = detail.sources;
  const globalLabel = `${globalCount} global approved principle${globalCount === 1 ? "" : "s"}`;

  if (!thread?.clientId) {
    return `Generation reads ${globalLabel} and this thread only. This thread has no client, so nothing can be tailored to one; open a client thread to use its knowledge, strategy and uploads.`;
  }

  const clientCount = mode === "TITLES" ? titlesPrinciples : ideasPrinciples;
  const kind = mode === "TITLES" ? "title" : "idea";
  const clientLabel = `${clientCount} ${thread.clientName ?? "client"} ${kind} principle${
    clientCount === 1 ? "" : "s"
  }`;
  return `Generation reads ${globalLabel}, ${clientLabel}, ${strategyRows} strategy row${
    strategyRows === 1 ? "" : "s"
  } and ${longFormUploads.length} long-form upload${
    longFormUploads.length === 1 ? "" : "s"
  } for ${thread.clientName ?? "this client"}.`;
}