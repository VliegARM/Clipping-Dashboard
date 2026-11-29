import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { dismissIntegrationWelcome, getIntegrationWelcome } from "@/lib/integrations-fns";
import { INTEGRATIONS } from "@/lib/integrations";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** First launch: shown to the owner while no integration status exists yet. */
export default function IntegrationWelcome() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchWelcome = useServerFn(getIntegrationWelcome);
  const dismiss = useServerFn(dismissIntegrationWelcome);
  const [open, setOpen] = useState(false);

  const query = useQuery({ queryKey: ["integration-welcome"], queryFn: () => fetchWelcome() });
  const show = Boolean(query.data?.show);

  useEffect(() => {
    if (show) setOpen(true);
  }, [show]);

  const close = useMutation({
    mutationFn: () => dismiss(),
    onSuccess: () => {
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["integration-welcome"] });
      queryClient.invalidateQueries({ queryKey: ["integration-state"] });
    },
  });

  if (!show) return null;

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close.mutate())}>
      <DialogContent className="max-w-lg border-[var(--hairline)] bg-background">
        <DialogHeader>
          <DialogTitle className="text-section font-semibold text-foreground">
            Welcome to Agency Admin
          </DialogTitle>
          <DialogDescription className="text-caption leading-relaxed text-muted-foreground">
            Work through the list in this order. The first two already run on Base44's built-in
            integrations. YouTube, Discord and Notion are optional for this training build.
          </DialogDescription>
        </DialogHeader>

        <ol className="space-y-2">
          {INTEGRATIONS.map((integration, index) => (
            <li
              key={integration.id}
              className="flex items-start gap-3 rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)] px-3 py-2.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] text-caption font-semibold text-foreground">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-label font-medium text-foreground">
                  {integration.name}
                  {integration.optional ? (
                    <span className="ml-2 text-caption font-normal text-muted-foreground">Optional</span>
                  ) : null}
                </p>
                <p className="mt-0.5 text-caption leading-relaxed text-muted-foreground">
                  {integration.builtIn ? "Built into Base44, nothing to install." : integration.summary}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <p className="text-caption leading-relaxed text-muted-foreground">
          Credentials belong in Base44 Secrets only. Never paste a key or token into this app or into
          a chat message.
        </p>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => close.mutate()}
            disabled={close.isPending}
            className="min-h-[44px] rounded-[12px] border border-[var(--hairline)] px-4 text-label font-medium text-muted-foreground transition-colors hover:bg-[var(--hover)] disabled:opacity-60"
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={() =>
              close.mutate(undefined, { onSuccess: () => navigate({ to: "/settings" }) })
            }
            disabled={close.isPending}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[12px] bg-primary px-4 text-label font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {close.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            Get Started
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}