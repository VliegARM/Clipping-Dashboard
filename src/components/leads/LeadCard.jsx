import { formatMoney } from "@/lib/currency";
import LeadStatusSelect from "./LeadStatusSelect";

export default function LeadCard({ lead, onStatusChange, pending }) {
  return (
    <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--surface-2)] p-3">
      <p className="text-body font-medium text-foreground">{lead.name}</p>
      {lead.channelUrl && (
        <a
          href={lead.channelUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-0.5 block truncate text-caption text-muted-foreground underline-offset-4 hover:underline"
        >
          {lead.channelUrl.replace(/^https?:\/\//, "")}
        </a>
      )}

      <dl className="mt-2 space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-caption text-muted-foreground">Upfront</dt>
          <dd className="numeric text-label text-foreground">{formatMoney(lead.upfrontCash)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-caption text-muted-foreground">Monthly</dt>
          <dd className="numeric text-label text-foreground">
            {formatMoney(lead.monthlyRecurring)}
            <span className="text-caption font-normal text-muted-foreground"> /mo</span>
          </dd>
        </div>
      </dl>

      <div className="mt-2.5">
        <LeadStatusSelect
          value={lead.status}
          onChange={(status) => onStatusChange(lead, status)}
          disabled={pending}
        />
      </div>
    </div>
  );
}