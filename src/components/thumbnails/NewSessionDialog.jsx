import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import FilterSelect from "@/components/shell/FilterSelect";
import { createThumbnailSession } from "@/lib/thumbnail-fns";

const FIELD_LABEL = "text-caption uppercase tracking-[0.12em] text-muted-foreground";

export default function NewSessionDialog({ open, onOpenChange, clients, onCreated }) {
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const create = useServerFn(createThumbnailSession);

  // Default to the first client whenever the dialog opens with a fresh list.
  useEffect(() => {
    if (open) setClientId((current) => current || clients?.[0]?.value || "");
  }, [open, clients]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Give the session a title.");
      return;
    }
    if (!clientId) {
      setError("Pick the client this session is for.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const session = await create({ data: { title: trimmed, clientId } });
      setTitle("");
      onCreated?.(session);
    } catch (createError) {
      setError(createError?.message || "The session could not be created.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setError(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="rounded-[16px] border-[var(--hairline)] bg-[var(--surface)] sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-section font-semibold">New thumbnail session</DialogTitle>
            <DialogDescription className="text-caption leading-relaxed text-muted-foreground">
              A session belongs to one client and keeps its own briefs, references and chat.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="session-title" className={FIELD_LABEL}>
                Session title
              </Label>
              <Input
                id="session-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                placeholder="Podcast clip thumbnails, week 12"
                className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
              />
            </div>

            <FilterSelect
              id="session-client"
              label="Client"
              value={clientId}
              onChange={setClientId}
              options={clients ?? []}
            />

            {error && (
              <p role="alert" className="text-caption text-danger">
                {error}
              </p>
            )}
          </div>

          <DialogFooter className="mt-5 gap-2">
            <DialogClose asChild>
              <Button type="button" variant="ghost" className="h-11 rounded-[12px]">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending} className="h-11 rounded-[12px]">
              {pending ? "Creating" : "Create session"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}