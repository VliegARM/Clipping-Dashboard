import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMoney } from "@/lib/currency";
import {
  CUSTOM_MONTHLY_MAX,
  CUSTOM_MONTHLY_MIN,
  CUSTOM_MONTHLY_STEP,
  PLAN_TYPES,
  clampCustomMonthly,
} from "@/lib/clients";

const FIELD_LABEL = "text-caption uppercase tracking-[0.12em] text-muted-foreground";
const FIELD_HINT = "text-caption text-muted-foreground";
const FIELD_ERROR = "text-caption text-danger";

/** Plan type, setup fee and the monthly fee control (stepper for custom plans). */
export default function PlanFeeFields({ values, onChange, onPlanChange, errors = {} }) {
  const isCustom = values.planType === "CUSTOM";
  const monthly = Number(values.monthlyFee);
  const canDecrease = Number.isFinite(monthly) && monthly > CUSTOM_MONTHLY_MIN;
  const canIncrease = Number.isFinite(monthly) && monthly < CUSTOM_MONTHLY_MAX;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="client-plan" className={FIELD_LABEL}>
            Plan type
          </Label>
          <Select value={values.planType} onValueChange={onPlanChange}>
            <SelectTrigger
              id="client-plan"
              className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PLAN_TYPES.map((plan) => (
                <SelectItem key={plan.value} value={plan.value}>
                  {plan.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="client-setup-fee" className={FIELD_LABEL}>
            Setup fee
          </Label>
          <Input
            id="client-setup-fee"
            type="number"
            min="0"
            step="1000"
            inputMode="numeric"
            value={values.setupFee}
            onChange={(event) => onChange({ setupFee: event.target.value })}
            className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] numeric text-base sm:text-body"
          />
          {errors.setupFee ? (
            <p className={FIELD_ERROR}>{errors.setupFee}</p>
          ) : (
            <p className={FIELD_HINT}>{formatMoney(values.setupFee)}</p>
          )}
        </div>
      </div>

      {isCustom ? (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="client-monthly-fee" className={FIELD_LABEL}>
              Monthly fee
            </Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                aria-label={`Decrease monthly fee by ${formatMoney(CUSTOM_MONTHLY_STEP)}`}
                disabled={!canDecrease}
                onClick={() => onChange({ monthlyFee: String(clampCustomMonthly(monthly - CUSTOM_MONTHLY_STEP)) })}
                className="h-11 w-11 shrink-0 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] p-0"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Input
                id="client-monthly-fee"
                type="number"
                min={CUSTOM_MONTHLY_MIN}
                max={CUSTOM_MONTHLY_MAX}
                step={CUSTOM_MONTHLY_STEP}
                inputMode="numeric"
                value={values.monthlyFee}
                onChange={(event) => onChange({ monthlyFee: event.target.value })}
                onBlur={() => onChange({ monthlyFee: String(clampCustomMonthly(monthly)) })}
                className="h-11 flex-1 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-center numeric text-base sm:text-body"
              />
              <Button
                type="button"
                variant="outline"
                aria-label={`Increase monthly fee by ${formatMoney(CUSTOM_MONTHLY_STEP)}`}
                disabled={!canIncrease}
                onClick={() => onChange({ monthlyFee: String(clampCustomMonthly(monthly + CUSTOM_MONTHLY_STEP)) })}
                className="h-11 w-11 shrink-0 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] p-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            {errors.monthlyFee ? (
              <p className={FIELD_ERROR}>{errors.monthlyFee}</p>
            ) : (
              <p className={FIELD_HINT}>
                {formatMoney(values.monthlyFee)} per month · {formatMoney(CUSTOM_MONTHLY_MIN)} to{" "}
                {formatMoney(CUSTOM_MONTHLY_MAX)} in {formatMoney(CUSTOM_MONTHLY_STEP)} steps
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="client-custom-plan" className={FIELD_LABEL}>
              Custom plan name
            </Label>
            <Input
              id="client-custom-plan"
              value={values.customPlanLabel}
              onChange={(event) => onChange({ customPlanLabel: event.target.value })}
              placeholder="e.g. Founder retainer"
              className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body"
            />
            {errors.customPlanLabel && <p className={FIELD_ERROR}>{errors.customPlanLabel}</p>}
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="client-monthly-fee" className={FIELD_LABEL}>
            Monthly fee
          </Label>
          <Input
            id="client-monthly-fee"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={values.monthlyFee}
            onChange={(event) => onChange({ monthlyFee: event.target.value })}
            className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] numeric text-base sm:text-body"
          />
          {errors.monthlyFee ? (
            <p className={FIELD_ERROR}>{errors.monthlyFee}</p>
          ) : (
            <p className={FIELD_HINT}>{formatMoney(values.monthlyFee)} per month</p>
          )}
        </div>
      )}
    </div>
  );
}