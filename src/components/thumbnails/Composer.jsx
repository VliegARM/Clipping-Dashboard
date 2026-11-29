import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MAX = 2000;

const BUSY_LABEL = {
  send: "Saving",
  generate: "Generating concepts",
  image: "Rendering image",
};

const BUSY_HINT = {
  send: "Saving the brief to this session…",
  generate: "Reading approved knowledge and this session…",
  image: "Building the image from this brief. This takes a few seconds…",
};

export default function Composer({ value, onChange, onSend, onGenerate, onGenerateImage, busy, error }) {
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
        <Label htmlFor="thumb-composer" className="text-card font-semibold text-foreground">
          Brief or prompt
        </Label>
        <p id="thumb-composer-hint" className="mt-1 text-caption leading-relaxed text-muted-foreground">
          Send saves it to this session. Generate concepts uses one AI integration credit.
          Generate image creates the actual thumbnail and uses image integration credits. Both
          read approved knowledge and this session only, and never retry on their own.
        </p>
        <Textarea
          id="thumb-composer"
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
          aria-describedby="thumb-composer-hint thumb-composer-count"
          placeholder="The video, the audience, the reference you have in mind"
          className="mt-2 min-h-[104px] rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
        />
        <p id="thumb-composer-count" className="mt-1 text-caption text-muted-foreground">
          {value.length} of {MAX} characters · Cmd or Ctrl + Enter generates concepts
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
            {busy === "generate" ? BUSY_LABEL.generate : "Generate concepts"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onGenerateImage}
            disabled={disabled}
            className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            {busy === "image" ? BUSY_LABEL.image : "Generate image"}
          </Button>
          {busy && (
            <span className="text-caption text-muted-foreground" aria-live="polite">
              {BUSY_HINT[busy]}
            </span>
          )}
        </div>
      </form>
    </GlassCard>
  );
}