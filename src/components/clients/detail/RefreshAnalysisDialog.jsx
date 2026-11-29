import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { analyzeYouTubeChannel, applyChannelAnalysis } from "@/lib/server-fns";
import AnalysisGuidance from "@/components/clients/AnalysisGuidance";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Refresh asks YouTube for the latest uploads, then replaces the strategy only
 * after the operator confirms. Disconnected: guidance, and the function is never
 * called.
 */
export default function RefreshAnalysisDialog({ open, onOpenChange, client, available, onApplied }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState(null);
  const analyze = useServerFn(analyzeYouTubeChannel);
  const apply = useServerFn(applyChannelAnalysis);

  async function handleRefresh() {
    setPending(true);
    setMessage(null);
    try {
      const result = await analyze({ data: { clientId: client.id } });
      if (!result?.connected) {
        setMessage({ tone: "info", text: result?.message ?? "The analysis is not connected yet." });
        return;
      }
      await apply({
        data: {
          clientId: client.id,
          analysis: {
            channelSummary: result.channelSummary,
            offers: result.offers,
            contentStrategy: result.contentStrategy,
            growthOpportunities: result.growthOpportunities,
            thumbnail: result.thumbnail ?? null,
            source: result.source,
          },
        },
      });
      toast.success("Strategy refreshed", {
        description: `${client.name}'s strategy was replaced with the latest analysis.`,
      });
      onOpenChange(false);
      onApplied?.();
    } catch (error) {
      setMessage({
        tone: "error",
        text: error?.message || "The analysis could not run. The strategy was left unchanged.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setMessage(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="rounded-[16px] border-[var(--hairline)] bg-[var(--surface)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-section font-semibold">Refresh analysis</DialogTitle>
          <DialogDescription className="text-caption text-muted-foreground">
            {available
              ? "This fetches the channel's latest uploads, classifies them with the four-minute rule and replaces the summary, offers and strategy."
              : "The channel analysis is not connected yet."}
          </DialogDescription>
        </DialogHeader>

        {available ? (
          <div className="space-y-3">
            <p className="rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] p-3 text-caption leading-relaxed text-muted-foreground">
              The current strategy is replaced once the new analysis is in. Nothing changes if you
              cancel or the run fails.
            </p>
            {message && (
              <p
                role="alert"
                className={
                  message.tone === "error"
                    ? "text-caption text-danger"
                    : "text-caption text-muted-foreground"
                }
              >
                {message.text}
              </p>
            )}
          </div>
        ) : (
          <AnalysisGuidance bare />
        )}

        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button type="button" variant="ghost" className="h-11 rounded-[12px]">
              {available ? "Cancel" : "Close"}
            </Button>
          </DialogClose>
          {available && (
            <Button onClick={handleRefresh} disabled={pending} className="h-11 rounded-[12px]">
              {pending ? "Refreshing" : "Replace strategy"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}