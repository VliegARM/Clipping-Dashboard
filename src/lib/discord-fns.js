import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";
import { DISCORD_DETECTION_CONTRACT } from "@/lib/discord";

/**
 * The Discord stage-detection backend function.
 *
 * Deliberately not scheduled and not called by the app: it is the target a
 * future every-30-minutes schedule would call. While detection is disabled and
 * the bot secret is absent it answers immediately without any external request.
 */
export const detectDiscordStages = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can run stage detection."), { status: 403 });
    }
    const response = await context.getBase44().functions.invoke("integrationSecureRun", {
      action: "discord-stage-run",
      payload: {},
    });
    return (
      response?.data ?? {
        ran: false,
        status: DISCORD_DETECTION_CONTRACT.status,
        reason: "NO_RESPONSE",
        matched: [],
        unmatched: [],
        failures: [],
      }
    );
  });

/** The contract as stored, so the schedule can be reviewed without guessing. */
export const getDiscordDetectionContract = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(({ context }) => {
    if (context.user?.role !== "admin") {
      throw Object.assign(new Error("Only the owner can read this contract."), { status: 403 });
    }
    return DISCORD_DETECTION_CONTRACT;
  });