import { formatMoney } from "@/lib/currency";
import { paymentStatusLabel, paymentTone, paymentTypeLabel } from "@/lib/payments";
import { cn } from "@/lib/utils";

const PILL = "inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[11px] font-medium";

/**
 * One payment on its due day: client, amount, type and status. An unpaid payment
 * is a button that opens the confirmation; a paid one is plain text.
 */
export default function PaymentChip({ payment, onSelect }) {
  const paid = payment.status === "PAID";
  const body = (
    <>
      <span className="flex items-baseline justify-between gap-1">
        <span className="truncate text-caption font-medium text-foreground">{payment.clientName}</span>
        <span className="numeric shrink-0 text-caption font-semibold text-foreground">
          {formatMoney(payment.amount)}
        </span>
      </span>
      <span className="mt-0.5 flex items-center justify-between gap-1">
        <span className="truncate text-[11px] text-muted-foreground">
          {paymentTypeLabel(payment.type)}
        </span>
        <span className={cn(PILL, paymentTone(payment.status))}>
          {paymentStatusLabel(payment.status)}
        </span>
      </span>
    </>
  );

  const base = "flex w-full flex-col rounded-[8px] border px-1.5 py-1 text-left";

  if (paid || !onSelect) {
    return <div className={cn(base, "border-[var(--hairline)] bg-[var(--soft)]")}>{body}</div>;
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(payment)}
      aria-label={`Mark ${formatMoney(payment.amount)} for ${payment.clientName} as paid`}
      className={cn(
        base,
        "border-[var(--hairline)] bg-[var(--surface-2)] transition-colors hover:border-primary/50 hover:bg-[var(--hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      {body}
    </button>
  );
}