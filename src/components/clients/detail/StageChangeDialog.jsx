import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { moveClientStage } from "@/lib/server-fns";
import { STAGES } from "@/lib/clients";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FIELD_LABEL = "text-caption uppercase tracking-[0.12em] text-muted-foreground";

export default function StageChangeDialog({ open, onOpenChange, client, initialStage, onMoved }) {
  const [stage, setStage] = useState(initialStage ?? STAGES[0].value);
  const [note, setNote] = useState("");
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const move = useServerFn(moveClientStage);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    setStage(initialStage ?? STAGES[0].value);
    setNote("");
    setError(null);
  }, [open, initialStage]);

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await move({ data: { clientId: client.id, stage, note: note.trim() || undefined } });
      toast.success("Stage updated", {
        description: `${client.name} moved to ${STAGES.find((item) => item.value === stage)?.label}.`,
      });
      onOpenChange(false);
      onMoved?.();
      router.invalidate();
    } catch (submitError) {
      setError(submitError?.message || "The stage could not be changed. Nothing was recorded.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[16px] border-[var(--hairline)] bg-[var(--surface)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-section font-semibold">Move production stage</DialogTitle>
          <DialogDescription className="text-caption text-muted-foreground">
            A new history entry is created. Earlier stages stay on record.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="stage-select" className={FIELD_LABEL}>
              New stage
            </Label>
            <Select value={stage} onValueChange={setStage}>
              <SelectTrigger
                id="stage-select"
                className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STAGES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="stage-note" className={FIELD_LABEL}>
              Note (optional)
            </Label>
            <Textarea
              id="stage-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              maxLength={500}
              placeholder="What changed?"
              className="rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body"
            />
          </div>

          {error && (
            <p role="alert" className="text-caption text-danger">
              {error}
            </p>
          )}

          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button type="button" variant="ghost" className="h-11 rounded-[12px]">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending} className="h-11 rounded-[12px]">
              {pending ? "Saving" : "Move stage"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}