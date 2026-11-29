import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MAX = 2000;

const BUSY_LABEL = { send: "Saving", propose: "Proposing" };

export default function KnowledgeComposer({ value, onChange, onSend, onPropose, busy, error, scopeLabel }) {
  const empty = value.trim().length === 0;
  const disabled = busy !== null || empty;

  return (
    <GlassCard>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!disabled) onPropose();
        }}
      >
        <Label htmlFor="knowledge-note" className="text-card font-semibold text-foreground">
          What should the AI know?
        </Label>
        <p id="knowledge-note-hint" className="mt-1 text-caption leading-relaxed text-muted-foreground">
          Write it in your own words for {scopeLabel}. Send saves your wording as approved knowledge.
          Generate asks the AI to propose principles from your note and what is already approved for
          this scope, using one AI integration credit. Proposals are saved only when you approve
          them, and nothing retries on its own.
        </p>
        <Textarea
          id="knowledge-note"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && !disabled) {
              event.preventDefault();
              onPropose();
            }
          }}
          maxLength={MAX}
          rows={4}
          aria-describedby="knowledge-note-hint knowledge-note-count"
          placeholder="e.g. Every title names the outcome before the method, and never uses the word hack."
          className="mt-2 min-h-[104px] rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
        />
        <p id="knowledge-note-count" className="mt-1 text-caption text-muted-foreground">
          {value.length} of {MAX} characters · Cmd or Ctrl + Enter generates
        </p>

        {error && (
          <p role="alert" className="mt-2 text-caption leading-relaxed text-danger">
            {error}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onSend}
            disabled={disabled}
            className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            {busy === "send" ? BUSY_LABEL.send : "Send"}
          </Button>
          <Button type="submit" disabled={disabled} className="h-11 rounded-[12px]">
            {busy === "propose" ? BUSY_LABEL.propose : "Generate"}
          </Button>
          {busy && (
            <span className="text-caption text-muted-foreground" aria-live="polite">
              {busy === "propose" ? "Reading this scope and drafting principles…" : "Saving to this scope…"}
            </span>
          )}
        </div>
      </form>
    </GlassCard>
  );
}