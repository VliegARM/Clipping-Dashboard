import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { createClient, updateClient } from "@/lib/server-fns";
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
import PlanFeeFields from "@/components/clients/PlanFeeFields";
import AnalyzeChannelSection from "@/components/clients/AnalyzeChannelSection";
import { formatMoney } from "@/lib/currency";
import {
  CUSTOM_MONTHLY_MAX,
  CUSTOM_MONTHLY_MIN,
  clampCustomMonthly,
} from "@/lib/clients";

const FIELD_LABEL = "text-caption uppercase tracking-[0.12em] text-muted-foreground";
const FIELD_ERROR = "text-caption text-danger";

const EMPTY_FORM = {
  name: "",
  channelUrl: "",
  planType: "TEAM_ONLY",
  customPlanLabel: "",
  setupFee: "30000",
  monthlyFee: "",
  startDate: "",
  notes: "",
};

function formFromClient(client) {
  if (!client) return EMPTY_FORM;
  return {
    name: client.name ?? "",
    channelUrl: client.channelUrl ?? "",
    planType: client.planType ?? "TEAM_ONLY",
    customPlanLabel: client.customPlanLabel ?? "",
    setupFee: client.setupFee === null || client.setupFee === undefined ? "" : String(client.setupFee),
    monthlyFee: client.monthlyFee === null || client.monthlyFee === undefined ? "" : String(client.monthlyFee),
    startDate: client.startDate ?? "",
    notes: client.notes ?? "",
  };
}

export default function ClientFormDialog({ open, onOpenChange, client = null, onSaved }) {
  const isEdit = Boolean(client);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [pending, setPending] = useState(false);
  const create = useServerFn(createClient);
  const update = useServerFn(updateClient);

  useEffect(() => {
    if (!open) return;
    setForm(formFromClient(client));
    setErrors({});
    setStatus(null);
  }, [open, client]);

  function patchForm(patch) {
    setForm((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(patch).forEach((key) => delete next[key]);
      return next;
    });
  }

  function handlePlanChange(planType) {
    if (planType === "CUSTOM") {
      patchForm({ planType, monthlyFee: String(clampCustomMonthly(form.monthlyFee)) });
      return;
    }
    patchForm({ planType });
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "A client name is required.";

    const channelUrl = form.channelUrl.trim();
    if (channelUrl && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(channelUrl)) {
      next.channelUrl = "Use a full link, starting with https://";
    }

    if (form.planType === "CUSTOM") {
      if (!form.customPlanLabel.trim()) next.customPlanLabel = "Name the custom plan.";
      const fee = Number(form.monthlyFee);
      if (!Number.isFinite(fee) || fee < CUSTOM_MONTHLY_MIN || fee > CUSTOM_MONTHLY_MAX) {
        next.monthlyFee = `Choose ${formatMoney(CUSTOM_MONTHLY_MIN)} to ${formatMoney(CUSTOM_MONTHLY_MAX)}.`;
      }
    } else if (form.monthlyFee !== "" && !(Number(form.monthlyFee) >= 0)) {
      next.monthlyFee = "Enter a monthly fee of 0 or more.";
    }

    if (form.setupFee !== "" && !(Number(form.setupFee) >= 0)) {
      next.setupFee = "Enter a setup fee of 0 or more.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) {
      setStatus({ tone: "error", message: "Check the highlighted fields and try again." });
      return;
    }

    const payload = {
      name: form.name.trim(),
      channelUrl: form.channelUrl.trim() || undefined,
      planType: form.planType,
      customPlanLabel: form.planType === "CUSTOM" ? form.customPlanLabel.trim() : undefined,
      setupFee: form.setupFee === "" ? undefined : Number(form.setupFee),
      monthlyFee: form.monthlyFee === "" ? undefined : Number(form.monthlyFee),
      startDate: form.startDate || undefined,
      notes: form.notes.trim() || undefined,
    };

    setPending(true);
    setStatus(null);
    try {
      const saved = isEdit
        ? await update({ data: { id: client.id, ...payload } })
        : await create({ data: payload });
      toast.success(isEdit ? "Client updated" : "Client created", {
        description: isEdit
          ? `${payload.name} was saved.`
          : `${payload.name} was added and starts at Waiting for footage.`,
      });
      onSaved?.(saved);
    } catch (error) {
      setStatus({
        tone: "error",
        message: error?.message || "The client could not be saved. Nothing was changed.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-[16px] border-[var(--hairline)] bg-[var(--surface)] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-section font-semibold">
            {isEdit ? "Edit client" : "Add client"}
          </DialogTitle>
          <DialogDescription className="text-caption text-muted-foreground">
            {isEdit
              ? "Change the plan, fees or details. Saving keeps the production history."
              : "The client is created with a first production stage of Waiting for footage."}
          </DialogDescription>
        </DialogHeader>

        <form id="client-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="client-name" className={FIELD_LABEL}>
              Client name
            </Label>
            <Input
              id="client-name"
              value={form.name}
              onChange={(event) => patchForm({ name: event.target.value })}
              placeholder="Personal brand name"
              aria-invalid={Boolean(errors.name)}
              className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body"
            />
            {errors.name && <p className={FIELD_ERROR}>{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="client-channel" className={FIELD_LABEL}>
              Channel URL
            </Label>
            <Input
              id="client-channel"
              value={form.channelUrl}
              onChange={(event) => patchForm({ channelUrl: event.target.value })}
              placeholder="https://youtube.com/@channel"
              aria-invalid={Boolean(errors.channelUrl)}
              className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body"
            />
            {errors.channelUrl && <p className={FIELD_ERROR}>{errors.channelUrl}</p>}
          </div>

          <PlanFeeFields
            values={form}
            onChange={patchForm}
            onPlanChange={handlePlanChange}
            errors={errors}
          />

          <div className="space-y-1.5">
            <Label htmlFor="client-start" className={FIELD_LABEL}>
              Start date
            </Label>
            <Input
              id="client-start"
              type="date"
              value={form.startDate}
              onChange={(event) => patchForm({ startDate: event.target.value })}
              className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="client-notes" className={FIELD_LABEL}>
              Notes
            </Label>
            <Textarea
              id="client-notes"
              value={form.notes}
              onChange={(event) => patchForm({ notes: event.target.value })}
              rows={3}
              placeholder="Anything the team should know"
              className="rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body"
            />
          </div>

          <AnalyzeChannelSection />

          {status && (
            <p role="alert" className={FIELD_ERROR}>
              {status.message}
            </p>
          )}

          <DialogFooter className="gap-2 pt-1">
            <DialogClose asChild>
              <Button type="button" variant="ghost" className="h-11 rounded-[12px]">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending} className="h-11 rounded-[12px]">
              {pending ? "Saving" : isEdit ? "Save changes" : "Create client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}