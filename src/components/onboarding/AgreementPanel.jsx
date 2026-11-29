import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import GlassCard from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/dates";
import { readableError } from "@/lib/errors";
import { saveOnboardingAgreement } from "@/lib/onboarding-fns";

const PLACEHOLDER_CLAUSES = [
  [
    "Services",
    "The agency produces short and long form video for the client's channel, as set out in the plan on the client record.",
  ],
  [
    "Fees",
    "The setup fee and monthly fee are the amounts recorded against the client in this app, collected on the agreed dates.",
  ],
  [
    "Access",
    "The client gives the team the channel and asset access needed to publish and to read performance.",
  ],
  [
    "Term and review",
    "The engagement runs month to month and is reviewed after the first 30 days of production.",
  ],
];

/** A plainly marked placeholder, generated in the browser so it needs no stored file. */
async function downloadPlaceholder() {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 56;
  const width = 595 - margin * 2;
  let y = margin;

  const write = (text, size, style = "normal") => {
    if (y > 740) {
      doc.addPage();
      y = margin;
    }
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, width);
    doc.text(lines, margin, y);
    y += lines.length * size * 1.4 + 10;
  };

  write("Content Agreement", 20, "bold");
  write("Replace with your approved agreement", 12, "bold");
  write(
    "This page is a placeholder. It is not a contract and carries no agreed terms until the owner replaces it with the agency's approved agreement.",
    10,
  );
  for (const [heading, body] of PLACEHOLDER_CLAUSES) {
    write(heading, 12, "bold");
    write(body, 10);
  }
  doc.save("agreement-placeholder.pdf");
}

export default function AgreementPanel({ agreement, canReplace, loading }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);
  const queryClient = useQueryClient();
  const saveAgreement = useServerFn(saveOnboardingAgreement);

  async function handleDownload() {
    setPending(true);
    setError(null);
    try {
      if (!agreement) {
        await downloadPlaceholder();
        return;
      }
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: agreement.fileUri,
      });
      window.open(signed_url, "_blank", "noopener,noreferrer");
    } catch (downloadError) {
      setError(readableError(downloadError, "The agreement could not be opened."));
    } finally {
      setPending(false);
    }
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPending(true);
    setError(null);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      await saveAgreement({ data: { fileUri: file_uri, fileName: file.name } });
      await queryClient.invalidateQueries({ queryKey: ["onboarding-agreement"] });
      toast.success("Agreement replaced");
    } catch (uploadError) {
      setError(readableError(uploadError, "The agreement could not be saved."));
    } finally {
      setPending(false);
    }
  }

  return (
    <GlassCard variant="flush">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--hairline)] px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-section font-semibold text-foreground">Content agreement</h2>
          <p className="mt-1 text-caption text-muted-foreground">
            {loading
              ? "Checking the approved agreement"
              : agreement
                ? `Approved agreement · ${agreement.fileName}`
                : "Placeholder — replace with your approved agreement"}
          </p>
          {agreement?.uploadedAt && (
            <p className="mt-0.5 text-caption text-muted-foreground">
              Replaced {formatDate(agreement.uploadedAt)}
              {agreement.uploadedBy ? ` by ${agreement.uploadedBy}` : ""}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleDownload}
            disabled={pending || loading}
            className="h-11 rounded-[12px] border-[var(--hairline)] bg-[var(--soft)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {pending ? "Preparing" : "Download"}
          </Button>
          {canReplace && (
            <>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFile}
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
              />
              <Button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={pending}
                className="h-11 rounded-[12px]"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Replace agreement
              </Button>
            </>
          )}
        </div>
      </header>

      <div className="px-5 py-4">
        {loading ? (
          <Skeleton className="h-4 w-64" />
        ) : (
          <p className="max-w-prose text-caption leading-relaxed text-muted-foreground">
            {agreement
              ? "Downloads serve the file the owner approved. Replacing it changes the copy the whole team downloads."
              : 'Downloading gives a placeholder page marked "Replace with your approved agreement". Nothing should be signed against it.'}
          </p>
        )}
        {!canReplace && (
          <p className="mt-1 text-caption text-muted-foreground">
            Only the owner can replace the agreement.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 text-caption text-danger">
            {error}
          </p>
        )}
      </div>
    </GlassCard>
  );
}