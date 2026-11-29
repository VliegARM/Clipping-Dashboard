import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { createManualSnapshot } from "@/lib/analytics-fns";
import AnalysisGuidance from "@/components/clients/AnalysisGuidance";
import FilterSelect from "@/components/shell/FilterSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

const FIELD_LABEL = "text-caption uppercase tracking-[0.12em] text-muted-foreground";
const FIELD =
  "h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body";

const EMPTY = {
  clientId: "",
  date: "",
  views: "",
  subscribers: "",
  watchHours: "",
  ctr: "",
  topVideos: "",
};

function numberField(raw, max) {
  const text = String(raw ?? "").trim();
  if (!text) return { value: null };
  const value = Number(text);
  if (!Number.isFinite(value) || value < 0) return { error: "use a number of 0 or more" };
  if (max !== undefined && value > max) return { error: `use a number up to ${max}` };
  return { value };
}

/** Everything the form needs before the server is called at all. */
function validate(form) {
  if (!form.clientId) return "Choose a client.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return "Choose the date this snapshot covers.";

  const numeric = [
    ["views", "Views"],
    ["subscribers", "Subscribers"],
    ["watchHours", "Watch hours"],
    ["ctr", "CTR"],
  ];
  for (const [key, label] of numeric) {
    const result = numberField(form[key], key === "ctr" ? 100 : undefined);
    if (result.error) return `${label}: ${result.error}.`;
  }

  if (form.topVideos.trim()) {
    let parsed;
    try {
      parsed = JSON.parse(form.topVideos);
    } catch {
      return "Top videos must be valid JSON.";
    }
    if (!Array.isArray(parsed)) return "Top videos must be a JSON array.";
    const broken = parsed.some(
      (item) =>
        !item || typeof item !== "object" || Array.isArray(item) || !String(item.title ?? "").trim(),
    );
    if (broken) return "Each top video needs a title.";
  }

  return null;
}

export default function ManualSnapshotDialog({
  open,
  onOpenChange,
  clientOptions,
  today,
  syncConnected,
  onSaved,
}) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);
  const save = useServerFn(createManualSnapshot);

  // Keyed on the first client's id, not the array: a refetch while the dialog is
  // open must not wipe what has already been typed.
  const firstClient = clientOptions?.[0]?.value ?? "";

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY, date: today ?? "", clientId: firstClient });
    setError(null);
  }, [open, today, firstClient]);

  const update = (patch) => setForm((previous) => ({ ...previous, ...patch }));

  async function handleSubmit(event) {
    event.preventDefault();
    const message = validate(form);
    if (message) {
      setError(message);
      return;
    }

    setPending(true);
    setError(null);
    try {
      await save({
        data: {
          clientId: form.clientId,
          date: form.date,
          views: numberField(form.views).value,
          subscribers: numberField(form.subscribers).value,
          watchHours: numberField(form.watchHours).value,
          impressionsCTR: numberField(form.ctr, 100).value,
          topVideos: form.topVideos.trim() || null,
        },
      });
      toast.success("Manual snapshot saved", {
        description: `${form.date} is now on record as a manual entry.`,
      });
      onOpenChange(false);
      onSaved?.();
    } catch (submitError) {
      setError(submitError?.message || "The snapshot could not be saved. Nothing was recorded.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-[16px] border-[var(--hairline)] bg-[var(--surface)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-section font-semibold">Add a manual snapshot</DialogTitle>
          <DialogDescription className="text-caption text-muted-foreground">
            One snapshot per client per day. Records added here are labelled Manual.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FilterSelect
              id="snapshot-client"
              label="Client"
              value={form.clientId}
              onChange={(clientId) => update({ clientId })}
              options={clientOptions ?? []}
            />
            <div className="space-y-1.5">
              <Label htmlFor="snapshot-date" className={FIELD_LABEL}>
                Date
              </Label>
              <Input
                id="snapshot-date"
                type="date"
                value={form.date}
                onChange={(event) => update({ date: event.target.value })}
                className={FIELD}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="snapshot-views" className={FIELD_LABEL}>
                Views
              </Label>
              <Input
                id="snapshot-views"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={form.views}
                onChange={(event) => update({ views: event.target.value })}
                placeholder="0"
                className={FIELD}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="snapshot-subscribers" className={FIELD_LABEL}>
                Subscribers
              </Label>
              <Input
                id="snapshot-subscribers"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={form.subscribers}
                onChange={(event) => update({ subscribers: event.target.value })}
                placeholder="0"
                className={FIELD}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="snapshot-hours" className={FIELD_LABEL}>
                Watch hours
              </Label>
              <Input
                id="snapshot-hours"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={form.watchHours}
                onChange={(event) => update({ watchHours: event.target.value })}
                placeholder="0"
                className={FIELD}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="snapshot-ctr" className={FIELD_LABEL}>
                Impressions CTR (%)
              </Label>
              <Input
                id="snapshot-ctr"
                type="number"
                min="0"
                max="100"
                step="any"
                inputMode="decimal"
                value={form.ctr}
                onChange={(event) => update({ ctr: event.target.value })}
                placeholder="0"
                className={FIELD}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="snapshot-videos" className={FIELD_LABEL}>
              Top videos JSON (optional)
            </Label>
            <Textarea
              id="snapshot-videos"
              value={form.topVideos}
              onChange={(event) => update({ topVideos: event.target.value })}
              rows={3}
              placeholder={'[{"title": "Clip name", "views": 1200, "format": "SHORT_FORM"}]'}
              className="rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] font-mono text-caption"
            />
            <p className="text-caption text-muted-foreground">
              A JSON array, each entry with a title. Checked before anything is saved.
            </p>
          </div>

          {error && (
            <p role="alert" className="text-caption text-danger">
              {error}
            </p>
          )}

          {!syncConnected && (
            <div className="space-y-1">
              <p className="text-caption font-medium text-foreground">
                YouTube sync is not connected, so snapshots are entered by hand.
              </p>
              <AnalysisGuidance />
            </div>
          )}

          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button type="button" variant="ghost" className="h-11 rounded-[12px]">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending} className="h-11 rounded-[12px]">
              {pending ? "Saving" : "Save snapshot"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}