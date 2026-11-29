import { useState } from "react";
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
import { createIdeationThread } from "@/lib/ideation-fns";

const NO_CLIENT = "NONE";
const FIELD_LABEL = "text-caption uppercase tracking-[0.12em] text-muted-foreground";

export default function NewThreadDialog({ open, onOpenChange, clients, onCreated }) {
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState(NO_CLIENT);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const create = useServerFn(createIdeationThread);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Give the thread a title.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const thread = await create({
        data: {
          title: trimmed,
          clientId: clientId === NO_CLIENT ? undefined : clientId,
        },
      });
      setTitle("");
      setClientId(NO_CLIENT);
      onCreated?.(thread);
    } catch (createError) {
      setError(createError?.message || "The thread could not be created.");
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
            <DialogTitle className="text-section font-semibold">New idea thread</DialogTitle>
            <DialogDescription className="text-caption leading-relaxed text-muted-foreground">
              Threads keep their own history. Tie one to a client to use that client&apos;s approved
              idea knowledge.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="thread-title" className={FIELD_LABEL}>
                Thread title
              </Label>
              <Input
                id="thread-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                placeholder="Shorts ideas for the October launch"
                className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
              />
            </div>

            <FilterSelect
              id="thread-client"
              label="Client (optional)"
              value={clientId}
              onChange={setClientId}
              options={[{ value: NO_CLIENT, label: "No client" }, ...(clients ?? [])]}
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
              {pending ? "Creating" : "Create thread"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}