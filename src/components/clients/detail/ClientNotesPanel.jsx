import DetailPanel, { PanelEmpty } from "@/components/clients/detail/DetailPanel";

export default function ClientNotesPanel({ notes, className }) {
  return (
    <DetailPanel title="Notes" className={className}>
      {notes ? (
        <p className="whitespace-pre-line text-body leading-relaxed text-muted-foreground">{notes}</p>
      ) : (
        <PanelEmpty>No notes yet. Edit the client to add context the team should know.</PanelEmpty>
      )}
    </DetailPanel>
  );
}