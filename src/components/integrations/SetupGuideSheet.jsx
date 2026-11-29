import { useState } from "react";
import { AlertTriangle, Check, Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CREDENTIAL_WARNING } from "@/lib/integrations";
import StatusPill from "@/components/integrations/StatusPill";

export default function SetupGuideSheet({ integration, state, open, onOpenChange, onTest, testing }) {
  const [done, setDone] = useState([]);

  if (!integration) return null;
  const guide = integration.guide;

  const toggle = (index) =>
    setDone((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
    );

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied");
    } catch {
      toast.error("The browser blocked copying. Select the text and copy it manually.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto border-[var(--hairline)] bg-background sm:max-w-lg">
        <SheetHeader className="text-left">
          <SheetTitle className="text-section font-semibold text-foreground">
            Set up {integration.name}
          </SheetTitle>
          <SheetDescription className="text-caption text-muted-foreground">
            Estimated time {guide.estimatedTime} · {guide.steps.length} steps
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-5 pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={state?.status} />
            {integration.builtIn ? (
              <span className="text-caption text-muted-foreground">Built into Base44</span>
            ) : (
              <span className="text-caption text-muted-foreground">
                Secret name: {integration.secretName}
              </span>
            )}
          </div>

          <p className="text-body leading-relaxed text-muted-foreground">{guide.intro}</p>

          <div className="flex gap-2 rounded-[12px] border border-danger/30 bg-danger/10 px-3 py-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            <p className="text-caption leading-relaxed text-foreground">{CREDENTIAL_WARNING}</p>
          </div>

          <section>
            <h3 className="text-label font-semibold text-foreground">Steps</h3>
            <ol className="mt-2 space-y-3">
              {guide.steps.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--soft)] text-caption font-semibold text-foreground">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-label font-medium text-foreground">{step.title}</p>
                    <p className="mt-0.5 text-caption leading-relaxed text-muted-foreground">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h3 className="text-label font-semibold text-foreground">Completion checklist</h3>
            <ul className="mt-2 space-y-1.5">
              {guide.checklist.map((item, index) => {
                const checked = done.includes(index);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggle(index)}
                      aria-pressed={checked}
                      className="flex w-full items-start gap-2 rounded-[10px] px-1.5 py-1.5 text-left transition-colors hover:bg-[var(--hover)]"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                          checked
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-[var(--hairline)] bg-[var(--soft)]"
                        }`}
                      >
                        {checked ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                      </span>
                      <span className="text-caption leading-relaxed text-foreground">{item}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h3 className="text-label font-semibold text-foreground">Examples</h3>
            <div className="mt-2 space-y-2">
              {guide.examples.map((example) => (
                <div
                  key={example.label}
                  className="rounded-[12px] border border-[var(--hairline)] bg-[var(--soft)]"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] px-3 py-1.5">
                    <span className="text-caption text-muted-foreground">{example.label}</span>
                    <button
                      type="button"
                      onClick={() => copy(example.code)}
                      className="inline-flex items-center gap-1 rounded-[8px] px-1.5 py-1 text-caption text-muted-foreground transition-colors hover:bg-[var(--hover)] hover:text-foreground"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </button>
                  </div>
                  <pre className="overflow-x-auto px-3 py-2 font-mono text-caption leading-relaxed text-foreground">
                    {example.code}
                  </pre>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--hairline)] pt-4">
            <button
              type="button"
              onClick={onTest}
              disabled={testing}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[12px] bg-primary px-4 text-label font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {testing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {testing ? "Testing connection" : "Test connection"}
            </button>
            <p className="text-caption text-muted-foreground">
              Runs one read-only check and reports the real result on the card.
            </p>
          </div>

          {state?.message ? (
            <p className="text-caption leading-relaxed text-muted-foreground">{state.message}</p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}