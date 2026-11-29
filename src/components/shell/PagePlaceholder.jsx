import GlassCard from "@/components/ui/glass-card";

export default function PagePlaceholder({ title, purpose }) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-title font-semibold text-foreground">{title}</h1>
        <p className="max-w-2xl text-body leading-relaxed text-muted-foreground">{purpose}</p>
      </header>
      <GlassCard>
        <p className="text-body text-foreground">Ready for the next build step.</p>
      </GlassCard>
    </div>
  );
}