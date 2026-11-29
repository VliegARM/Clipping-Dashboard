import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LEAD_STAGES } from "@/lib/leads";

export default function LeadStatusSelect({ value, onChange, disabled }) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger
        aria-label="Lead stage"
        className="h-9 w-full rounded-[10px] border-[var(--hairline)] bg-[var(--soft)] text-caption"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LEAD_STAGES.map((stage) => (
          <SelectItem key={stage.value} value={stage.value} className="text-caption">
            {stage.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}