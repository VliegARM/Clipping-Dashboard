import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import FilterSelect from "@/components/shell/FilterSelect";
import { CLIENT_STATUSES, PLAN_TYPES, STAGES } from "@/lib/clients";

const FIELD_LABEL = "text-caption uppercase tracking-[0.12em] text-muted-foreground";

export default function ClientsFilters({ values, onChange, onClear, hasFilters }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,168px))_auto] lg:items-end">
      <div className="space-y-1.5">
        <Label htmlFor="client-search" className={FIELD_LABEL}>
          Search
        </Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="client-search"
            type="search"
            value={values.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Client name"
            className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] pl-9 text-base sm:text-body"
          />
        </div>
      </div>

      <FilterSelect
        id="client-status-filter"
        label="Status"
        value={values.status}
        onChange={(status) => onChange({ status })}
        options={[{ value: "ALL", label: "All statuses" }, ...CLIENT_STATUSES]}
      />
      <FilterSelect
        id="client-plan-filter"
        label="Plan"
        value={values.planType}
        onChange={(planType) => onChange({ planType })}
        options={[{ value: "ALL", label: "All plans" }, ...PLAN_TYPES]}
      />
      <FilterSelect
        id="client-stage-filter"
        label="Stage"
        value={values.stage}
        onChange={(stage) => onChange({ stage })}
        options={[{ value: "ALL", label: "All stages" }, ...STAGES]}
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