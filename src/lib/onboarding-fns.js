import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const AGREEMENT_KEY = "onboarding_agreement";

function parseStored(value) {
  try {
    return JSON.parse(value ?? "");
  } catch {
    return null;
  }
}

async function findAgreementRow(base44) {
  const page = await base44.asServiceRole.entities.AppSetting.filter(
    { key: AGREEMENT_KEY },
    { limit: 1 },
  );
  return (Array.isArray(page) ? page : page.items)?.[0] ?? null;
}

/**
 * The agreement the owner has approved, if one has been uploaded. Only the file
 * reference and its name are returned; the file itself is signed when it is opened.
 */
export const getOnboardingAgreement = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const row = await findAgreementRow(context.getBase44());
    const stored = row ? parseStored(row.value) : null;
    if (!stored?.fileUri) return null;
    return {
      fileUri: stored.fileUri,
      fileName: stored.fileName ?? "Agreement",
      uploadedAt: stored.uploadedAt ?? null,
      uploadedBy: stored.uploadedBy ?? null,
    };
  });

/** Replacing the agreement is the owner's decision alone. */
export const saveOnboardingAgreement = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      fileUri: z.string().min(1).max(500),
      fileName: z.string().trim().min(1).max(200),
    }),
  )
  .handler(async ({ data, context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can replace the agreement."), { status: 403 });
    }
    const base44 = context.getBase44();
    const name = context.user?.full_name || context.user?.email || "Owner";
    const value = JSON.stringify({
      fileUri: data.fileUri,
      fileName: data.fileName,
      uploadedAt: new Date().toISOString(),
      uploadedBy: name,
    });
    const patch = { value, category: "GENERAL", updatedAt: new Date().toISOString(), updatedBy: name };
    const existing = await findAgreementRow(base44);

    return existing
      ? base44.asServiceRole.entities.AppSetting.update(existing.id, patch)
      : base44.asServiceRole.entities.AppSetting.create({ key: AGREEMENT_KEY, ...patch });
  });