import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MAX = 2000;

const COPY = {
  IDEAS: {
    label: "What should the ideas be about?",
    hint: "Send saves a note to this thread. Generate asks for 3 to 5 ideas, each with an angle, a hook, an audience promise and the reasoning, and saves them as a draft batch. One AI integration credit per generation. Nothing retries on its own.",
    action: "Generate ideas",
    busy: "Generating ideas",
    placeholder: "A topic, a format, or a question about what to make next",
  },
  TITLES: {
    label: "What should the titles lean into?",
    hint: "Send saves a note to this thread. Generate writes three title alternatives for up to five of this client's long-form uploads, grouped by the original upload, and saves them as a draft batch. One AI integration credit per generation. Nothing retries on its own.",
    action: "Generate titles",
    busy: "Generating titles",
    placeholder: "An angle to lean into, or a note about the audience",
  },
};

export default function Composer({
  mode = "IDEAS",
  value,
  onChange,
  onSend,
  onGenerate,
  onRetry,
  busy,
  error,
  sourcesNote,
}) {
  const copy = COPY[mode] ?? COPY.IDEAS;
  const empty = value.trim().length === 0;
  const disabled = busy !== null || empty;

  return (
    <GlassCard>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!disabled) onGenerate();
        }}
      >
        <Label htmlFor="idea-composer" className="text-card font-semibold text-foreground">
          {copy.label}
        </Label>
        <p id="idea-composer-hint" className="mt-1 text-caption leading-relaxed text-muted-foreground">
          {copy.hint}
        </p>
        {sourcesNote && (
          <p
            id="idea-composer-sources"
            className="mt-1 text-caption leading-relaxed text-muted-foreground"
          >
            {sourcesNote}
          </p>
        )}
        <Textarea
          id="idea-composer"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && !disabled) {
              event.preventDefault();
              onGenerate();
            }
          }}
          maxLength={MAX}
          rows={4}
          aria-describedby={
            sourcesNote
              ? "idea-composer-hint idea-composer-sources idea-composer-count"
              : "idea-composer-hint idea-composer-count"
          }
          placeholder={copy.placeholder}
          className="mt-2 min-h-[104px] rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
        />
        <p id="idea-composer-count" className="mt-1 text-caption text-muted-foreground">
          {value.length} of {MAX} characters · Cmd or Ctrl + Enter generates
        </p>

        {error && (
          <>
            <p role="alert" className="mt-2 text-caption leading-relaxed text-danger">
              {error}
            </p>
            {onRetry && (
              <Button
                type="button"
                variant="outline"
                onClick={onRetry}
                disabled={busy !== null}
                className="mt-2 h-9 rounded-[10px] border-[var(--hairline)] bg-[var(--soft)] text-caption"
              >
                Retry
              </Button>
            )}
          </>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onSend}
            disabled={disabled}
            className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            {busy === "send" ? "Saving" : "Send"}
          </Button>
          <Button type="submit" disabled={disabled} className="h-11 rounded-[12px]">
            {busy === "generate" ? copy.busy : copy.action}
          </Button>
          {busy === "generate" && (
            <span className="text-caption text-muted-foreground" aria-live="polite">
              Reading approved knowledge, strategy and uploads…
            </span>
          )}
        </div>
      </form>
    </GlassCard>
  );
}