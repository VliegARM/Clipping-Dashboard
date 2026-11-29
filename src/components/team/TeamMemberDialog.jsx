import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { TEAM_ROLES } from "@/lib/clients";
import { readableError } from "@/lib/errors";
import { saveTeamMember } from "@/lib/team-fns";

const EMPTY = { name: "", role: "SHORT_FORM_EDITOR", monthlyCost: "", capacityClients: "3", active: true };
const FIELD = "mt-1 h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]";

export default function TeamMemberDialog({
  open,
  onOpenChange,
  member,
  clientId,
  clientOptions = [],
  onSaved,
}) {
  const save = useServerFn(saveTeamMember);
  const [form, setForm] = useState({ ...EMPTY, clientId: clientId ?? "" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return;
    setForm(
      member
        ? {
            clientId: clientId ?? "",
            name: member.name,
            role: member.role,
            monthlyCost: String(member.monthlyCost ?? 0),
            capacityClients: String(member.capacityClients ?? 0),
            active: member.active !== false,
          }
        : { ...EMPTY, clientId: clientId ?? "" },
    );
    setError(null);
  }, [open, member?.id, clientId]);

  const patch = (values) => setForm((previous) => ({ ...previous, ...values }));

  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await save({
        data: {
          id: member?.id,
          clientId: form.clientId,
          name: form.name.trim(),
          role: form.role,
          monthlyCost: Number(form.monthlyCost) || 0,
          capacityClients: Number(form.capacityClients) || 0,
          active: form.active,
        },
      });
      await onSaved?.();
      toast.success(member ? "Team member updated" : "Team member assigned");
      onOpenChange(false);
    } catch (submitError) {
      setError(readableError(submitError, "The team member could not be saved."));
    } finally {
      setPending(false);
    }
  }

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
            {member ? "Edit team member" : "Assign team member"}
          </DialogTitle>
          <DialogDescription className="text-caption leading-relaxed text-muted-foreground">
            Only the owner can assign or change a team member.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label htmlFor="member-client" className="text-caption text-muted-foreground">
              Client
            </Label>
            <Select value={form.clientId} onValueChange={(value) => patch({ clientId: value })}>
              <SelectTrigger id="member-client" className={FIELD}>
                <SelectValue placeholder="Choose a client" />
              </SelectTrigger>
              <SelectContent>
                {clientOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="member-name" className="text-caption text-muted-foreground">
              Name
            </Label>
            <Input
              id="member-name"
              value={form.name}
              onChange={(event) => patch({ name: event.target.value })}
              maxLength={120}
              className={FIELD}
            />
          </div>

          <div>
            <Label htmlFor="member-role" className="text-caption text-muted-foreground">
              Role
            </Label>
            <Select value={form.role} onValueChange={(value) => patch({ role: value })}>
              <SelectTrigger id="member-role" className={FIELD}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TEAM_ROLES.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="member-cost" className="text-caption text-muted-foreground">
                Monthly cost
              </Label>
              <Input
                id="member-cost"
                type="number"
                min="0"
                step="1"
                value={form.monthlyCost}
                onChange={(event) => patch({ monthlyCost: event.target.value })}
                className={FIELD}
              />
            </div>
            <div>
              <Label htmlFor="member-capacity" className="text-caption text-muted-foreground">
                Client capacity
              </Label>
              <Input
                id="member-capacity"
                type="number"
                min="0"
                max="20"
                step="1"
                value={form.capacityClients}
                onChange={(event) => patch({ capacityClients: event.target.value })}
                className={FIELD}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--hairline)] px-3 py-2.5">
            <div>
              <p className="text-label font-medium text-foreground">Active</p>
              <p className="text-caption text-muted-foreground">
                Inactive members stay on record but leave the cost totals.
              </p>
            </div>
            <Switch
              checked={form.active}
              onCheckedChange={(checked) => patch({ active: checked })}
              aria-label="Active team member"
            />
          </div>

          {error && (
            <p role="alert" className="text-caption text-danger">
              {error}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="h-11 rounded-[12px]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={pending || !form.name.trim() || !form.clientId}
              className="h-11 rounded-[12px]"
            >
              {pending ? "Saving" : member ? "Save changes" : "Assign"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}