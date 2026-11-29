import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import FilterSelect from "@/components/shell/FilterSelect";
import { PAYMENT_STATUSES } from "@/lib/payments";

const TYPES = [
  { value: "SETUP", label: "Setup fee" },
  { value: "MONTHLY", label: "Monthly fee" },
];

export default function PaymentFilters({ values, onChange, onClear, monthOptions, clientOptions, hasFilters }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end">
      <FilterSelect
        id="payment-month-filter"
        label="Month"
        value={values.month}
        onChange={(month) => onChange({ month })}
        options={[{ value: "ALL", label: "All months" }, ...monthOptions]}
      />
      <FilterSelect
        id="payment-status-filter"
        label="Status"
        value={values.status}
        onChange={(status) => onChange({ status })}
        options={[
          { value: "ALL", label: "All statuses" },
          ...PAYMENT_STATUSES.map(({ value, label }) => ({ value, label })),
        ]}
      />
      <FilterSelect
        id="payment-client-filter"
        label="Client"
        value={values.clientId}
        onChange={(clientId) => onChange({ clientId })}
        options={[{ value: "ALL", label: "All clients" }, ...clientOptions]}
      />
      <FilterSelect
        id="payment-type-filter"
        label="Type"
        value={values.type}
        onChange={(type) => onChange({ type })}
        options={[{ value: "ALL", label: "All types" }, ...TYPES]}
      />

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          className="h-11 justify-start gap-2 rounded-[12px] px-3 text-label text-muted-foreground hover:text-foreground lg:justify-center"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Clear
        </Button>
      )}
    </div>
  );
}