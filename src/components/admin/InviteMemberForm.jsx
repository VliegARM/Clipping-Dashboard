import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { UserPlus } from "lucide-react";
import { inviteTeamMember } from "@/lib/team-access-fns";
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

export default function InviteMemberForm() {
  const queryClient = useQueryClient();
  const invite = useServerFn(inviteTeamMember);
  const [email, setEmail] = useState("");
  const [level, setLevel] = useState("TEAM_MEMBER");
  const [status, setStatus] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const address = email.trim();
    if (!address) return;
    setPending(true);
    setStatus(null);
    try {
      await invite({ data: { email: address, role: level === "OWNER" ? "admin" : "user" } });
      setStatus({ tone: "ok", message: `Invitation sent to ${address}.` });
      setEmail("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "team"] });
    } catch (err) {
      setStatus({ tone: "error", message: err?.message || "The invitation could not be sent." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="invite-email" className="text-caption uppercase tracking-[0.12em] text-muted-foreground">
          Email
        </Label>
        <Input
          id="invite-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="teammate@agency.com"
          className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)] text-base sm:text-body"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="invite-level" className="text-caption uppercase tracking-[0.12em] text-muted-foreground">
          Access level
        </Label>
        <Select value={level} onValueChange={setLevel}>
          <SelectTrigger id="invite-level" className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="TEAM_MEMBER">TEAM_MEMBER · operational use</SelectItem>
            <SelectItem value="OWNER">OWNER · full administration</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" disabled={pending || !email.trim()} className="h-11 w-full gap-2 rounded-[12px]">
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        {pending ? "Sending invite" : "Send invitation"}
      </Button>

      {status && (
        <p
          role="status"
          className={
            status.tone === "ok"
              ? "text-caption leading-relaxed text-success"
              : "text-caption leading-relaxed text-danger"
          }
        >
          {status.message}
        </p>
      )}
    </form>
  );
}