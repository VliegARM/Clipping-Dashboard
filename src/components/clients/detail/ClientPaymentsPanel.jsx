import DetailPanel, { PanelEmpty } from "@/components/clients/detail/DetailPanel";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/currency";
import { paymentStatusLabel, paymentTone, paymentTypeLabel, splitPayments } from "@/lib/payments";
import { cn } from "@/lib/utils";

const PILL = "inline-flex items-center rounded-full border px-2 py-0.5 text-caption font-medium";

function PaymentRow({ payment, dateLabel, date }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-body font-medium text-foreground">
          {paymentTypeLabel(payment.type)}
        </p>
        <p className="text-caption text-muted-foreground">
          {dateLabel} {formatDate(date)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <p className="numeric text-label text-foreground">{formatMoney(payment.amount)}</p>
        <span className={cn(PILL, paymentTone(payment.status))}>
          {paymentStatusLabel(payment.status)}
        </span>
      </div>
    </li>
  );
}

export default function ClientPaymentsPanel({ payments, className }) {
  const { upcoming, history } = splitPayments(payments);
  const empty = upcoming.length === 0 && history.length === 0;

  return (
    <DetailPanel
      title="Payments"
      caption={
        empty
          ? "Nothing recorded yet"
          : `${upcoming.length} upcoming · ${history.length} paid`
      }
      action={{ label: "Open Money", to: "/money" }}
      className={className}
    >
      {empty ? (
        <PanelEmpty>
          No payments are recorded for this client. Payments added on the Money page appear here.
        </PanelEmpty>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          <div>
            <p className="text-caption uppercase tracking-[0.12em] text-muted-foreground">Upcoming</p>
            {upcoming.length === 0 ? (
              <p className="mt-2 text-caption text-muted-foreground">Nothing outstanding.</p>
            ) : (
              <ul className="mt-1 divide-y divide-[var(--hairline)]">
                {upcoming.slice(0, 4).map((payment) => (
                  <PaymentRow key={payment.id} payment={payment} dateLabel="Due" date={payment.dueDate} />
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="text-caption uppercase tracking-[0.12em] text-muted-foreground">History</p>
            {history.length === 0 ? (
              <p className="mt-2 text-caption text-muted-foreground">No payments received yet.</p>
            ) : (
              <ul className="mt-1 divide-y divide-[var(--hairline)]">
                {history.slice(0, 4).map((payment) => (
                  <PaymentRow
                    key={payment.id}
                    payment={payment}
                    dateLabel="Paid"
                    date={payment.paidDate ?? payment.dueDate}
                  />
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </DetailPanel>
  );
}