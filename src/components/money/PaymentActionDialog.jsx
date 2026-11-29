import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { markPaymentPaid, reopenPayment } from "@/lib/server-fns";
import { formatMoney } from "@/lib/currency";
import { formatDate } from "@/lib/dates";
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
 * Confirms the client and the amount before the one Payment record changes. Both
 * actions edit that record only, so every page that reads Payments updates with it.
 */
export default function PaymentActionDialog({ open, onOpenChange, payment, mode, today, onDone }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const markPaid = useServerFn(markPaymentPaid);
  const reopen = useServerFn(reopenPayment);

  async function handleConfirm() {
    if (!payment) return;
    setPending(true);
    setError(null);
    try {
      if (mode === "reopen") {
        await reopen({ data: { id: payment.id } });
        toast.success("Payment reopened", {
          description: `${formatMoney(payment.amount)} for ${payment.clientName} is pending again.`,
        });
      } else {
        await markPaid({ data: { id: payment.id } });
        toast.success("Payment marked paid", {
          description: `${formatMoney(payment.amount)} from ${payment.clientName} was recorded.`,
        });
      }
      onOpenChange(false);
      onDone?.();
    } catch (actionError) {
      setError(actionError?.message || "The payment could not be updated. Nothing was changed.");
    } finally {
      setPending(false);
    }
  }

  const isReopen = mode === "reopen";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setError(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="rounded-[16px] border-[var(--hairline)] bg-[var(--surface)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-section font-semibold">
            {isReopen ? "Reopen payment" : "Mark payment as paid"}
          </DialogTitle>
          <DialogDescription className="text-caption leading-relaxed text-muted-foreground">
            {payment && !isReopen
              ? `Mark ${formatMoney(payment.amount)} from ${payment.clientName} as paid? The paid date becomes today, ${formatDate(today)}.`
              : payment
                ? `Set ${formatMoney(payment.amount)} for ${payment.clientName} back to pending and clear the paid date.`
                : ""}
          </DialogDescription>
        </DialogHeader>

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
          <Button
            onClick={handleConfirm}
            disabled={pending || !payment}
            variant={isReopen ? "outline" : "default"}
            className="h-11 rounded-[12px]"
          >
            {pending ? "Saving" : isReopen ? "Reopen payment" : "Mark paid"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}