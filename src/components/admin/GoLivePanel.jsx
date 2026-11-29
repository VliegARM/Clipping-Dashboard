import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GlassCard from "@/components/ui/glass-card";
import { getGoLiveUrl, saveGoLiveUrl } from "@/lib/golive-fns";

const STEPS = [
  "Open the saved address in Safari on iPhone or Chrome on Android, signed in as your own app user.",
  "Use the browser's own menu: Share, then Add to Home Screen on iPhone; the three-dot menu, then Add to Home screen on Android.",
  "The shortcut opens the browser version of the app. It is not a native app install and it does not work offline.",
];

/** Where the published address is recorded, plus how to reach it from a phone. */
export default function GoLivePanel() {
  const queryClient = useQueryClient();
  const fetchUrl = useServerFn(getGoLiveUrl);
  const saveUrl = useServerFn(saveGoLiveUrl);
  const [value, setValue] = useState("");

  const query = useQuery({ queryKey: ["go-live-url"], queryFn: () => fetchUrl() });
  const saved = query.data ?? null;

  useEffect(() => {
    if (saved?.url) setValue(saved.url);
  }, [saved?.url]);

  const save = useMutation({
    mutationFn: () => saveUrl({ data: { url: value } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["go-live-url"] });
      toast.success("Live address saved");
    },
    onError: (error) => toast.error(error?.message || "The address could not be saved."),
  });

  return (
    <GlassCard variant="flush">
      <header className="flex items-start gap-2 border-b border-[var(--hairline)] px-5 py-4">
        <Smartphone className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
        <div>
          <h2 className="text-section font-semibold text-foreground">Go live</h2>
          <p className="mt-1 text-caption text-muted-foreground">
            The published address of this app, kept here for the team.
          </p>
        </div>
      </header>

      <div className="space-y-4 px-5 py-4">
        {saved ? (
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-muted-foreground">
            <a
              href={saved.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-label font-medium text-primary hover:underline"
            >
              {saved.url}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {saved.savedBy ? <span>Saved by {saved.savedBy}</span> : null}
          </p>
        ) : (
          <p className="text-caption leading-relaxed text-muted-foreground">
            Nothing saved yet. Publish the app first, then paste its published https address here.
            Editor and preview addresses are refused.
          </p>
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (value.trim()) save.mutate();
          }}
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
        >
          <div className="min-w-0 flex-1">
            <Label htmlFor="go-live-url" className="text-label text-muted-foreground">
              Published app address
            </Label>
            <Input
              id="go-live-url"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="https://your-app.base44.app"
              inputMode="url"
              autoComplete="off"
              className="mt-1 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
            />
          </div>
          <Button
            type="submit"
            disabled={save.isPending || value.trim().length === 0}
            className="h-11 rounded-[12px]"
          >
            {save.isPending ? "Saving" : "Save address"}
          </Button>
        </form>

        <ul className="space-y-1 text-caption leading-relaxed text-muted-foreground">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>
    </GlassCard>
  );
}