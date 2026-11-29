import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { can } from "@/lib/accessPolicy";
import { NAV_ITEMS } from "@/lib/navigation";
import { readableError } from "@/lib/errors";
import {
  generateThumbnailImage,
  generateThumbnailReply,
  getThumbnailSession,
  listThumbnailOverview,
  postThumbnailMessage,
} from "@/lib/thumbnail-fns";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import NewSessionDialog from "@/components/thumbnails/NewSessionDialog";
import SessionList from "@/components/thumbnails/SessionList";
import SessionMessages from "@/components/thumbnails/SessionMessages";
import Composer from "@/components/thumbnails/Composer";
import KnowledgePanel from "@/components/thumbnails/KnowledgePanel";
import EmptyThumbnails from "@/components/thumbnails/EmptyThumbnails";

const page = NAV_ITEMS[6];

export const Route = createFileRoute("/_authed/thumbnails")({
  head: () => ({
    meta: [
      { title: "Thumbnails · Agency Admin" },
      { name: "description", content: page.purpose },
    ],
  }),
  component: ThumbnailsPage,
});

function ThumbnailsPage() {
  const { user } = useAuth();
  const canTrain = can(user, "operations.write");
  const [selectedId, setSelectedId] = useState(null);
  const [composer, setComposer] = useState("");
  const [busy, setBusy] = useState(null);
  const [composerError, setComposerError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const overviewFn = useServerFn(listThumbnailOverview);
  const sessionFn = useServerFn(getThumbnailSession);
  const sendFn = useServerFn(postThumbnailMessage);
  const generateFn = useServerFn(generateThumbnailReply);
  const imageFn = useServerFn(generateThumbnailImage);

  const overview = useQuery({
    queryKey: ["thumbnails", "overview"],
    queryFn: () => overviewFn(),
  });

  const sessions = overview.data?.sessions ?? [];
  const activeId = selectedId ?? sessions[0]?.id ?? null;

  const sessionQuery = useQuery({
    queryKey: ["thumbnails", "session", activeId],
    queryFn: () => sessionFn({ data: { sessionId: activeId } }),
    enabled: Boolean(activeId),
  });

  const detail = sessionQuery.data;
  const session = detail?.session ?? null;

  async function refreshAll() {
    await queryClient.invalidateQueries({ queryKey: ["thumbnails"] });
  }

  async function handleSend() {
    const content = composer.trim();
    if (!content || !activeId || busy) return;
    setBusy("send");
    setComposerError(null);
    try {
      await sendFn({ data: { sessionId: activeId, content } });
      setComposer("");
      await refreshAll();
    } catch (sendError) {
      setComposerError(readableError(sendError, "The brief could not be saved."));
    } finally {
      setBusy(null);
    }
  }

  async function handleGenerate() {
    const content = composer.trim();
    // A generation is a paid call: one at a time, and only when the operator asks.
    if (!content || !activeId || busy) return;
    setBusy("generate");
    setComposerError(null);
    try {
      await generateFn({ data: { sessionId: activeId, content } });
      setComposer("");
      await refreshAll();
    } catch (generateError) {
      setComposerError(
        readableError(generateError, "Concepts could not be generated. Nothing was saved."),
      );
    } finally {
      setBusy(null);
    }
  }

  async function handleGenerateImage() {
    const content = composer.trim();
    // Image generation is a paid call: one at a time, only on this press.
    if (!content || !activeId || busy) return;
    setBusy("image");
    setComposerError(null);
    try {
      await imageFn({ data: { sessionId: activeId, content } });
      setComposer("");
      await refreshAll();
    } catch (imageError) {
      setComposerError(
        readableError(imageError, "The thumbnail image could not be generated. Nothing was saved."),
      );
    } finally {
      setBusy(null);
    }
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
          <h1 className="text-title font-semibold text-foreground">Thumbnails</h1>
          <p className="mt-1 max-w-2xl text-body leading-relaxed text-muted-foreground">
            {page.purpose}
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="h-11 shrink-0 rounded-[12px]">
          New session
        </Button>
      </header>

      {overview.isError ? (
        <GlassCard className="text-center">
          <p className="text-body font-medium text-danger">The thumbnail workspace could not be loaded.</p>
          <p className="mx-auto mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            {overview.error?.message || "The request failed. Your saved sessions are unchanged."}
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
      ) : sessions.length === 0 ? (
        <EmptyThumbnails
          onCreate={() => setDialogOpen(true)}
          hasClients={(overview.data?.clients ?? []).length > 0}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          <SessionList sessions={sessions} selectedId={activeId} onSelect={setSelectedId} />

          <div className="space-y-4">
            {sessionQuery.isPending ? (
              <GlassCard variant="compact" aria-busy="true">
                <Skeleton className="h-5 w-56" />
                <Skeleton className="mt-3 h-24 w-full" />
              </GlassCard>
            ) : !session ? (
              <GlassCard className="text-center">
                <p className="text-body font-medium text-foreground">This session is not available</p>
                <p className="mt-1 text-caption text-muted-foreground">
                  It may have been archived. Pick another session from the saved history.
                </p>
              </GlassCard>
            ) : (
              <>
                <SessionMessages session={session} messages={detail?.messages ?? []} />
                <Composer
                  value={composer}
                  onChange={setComposer}
                  onSend={handleSend}
                  onGenerate={handleGenerate}
                  onGenerateImage={handleGenerateImage}
                  busy={busy}
                  error={composerError}
                />
                <KnowledgePanel
                  session={session}
                  globalKnowledge={overview.data?.globalKnowledge ?? []}
                  clientKnowledge={detail?.clientKnowledge ?? []}
                  canTrain={canTrain}
                  onSaved={refreshAll}
                />
              </>
            )}
          </div>
        </div>
      )}

      <NewSessionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        clients={overview.data?.clients ?? []}
        onCreated={handleCreated}
      />
    </div>
  );
}