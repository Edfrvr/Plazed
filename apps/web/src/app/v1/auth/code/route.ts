import { requestCode } from "@plazed/auth";
import { clientIp, jsonBody, text } from "@/lib/session";

/** POST /v1/auth/code  { phone } */
export async function POST(request: Request) {
  const body = await jsonBody(request);
  const result = await requestCode({
    phone: text(body, "phone"),
    ip: await clientIp(),
    // SMS, decided 2026-09-21. WhatsApp was dropped: it needed Meta business
    // verification and an approved template for a saving that only mattered at
    // volumes Plazed does not have yet.
    channel: "sms",
  });

  if (result.ok) {
    return Response.json({ resendAfterMs: result.resendAfterMs });
  }
  if (result.reason === "wait") {
    return Response.json({ error: "wait", waitMs: result.waitMs }, { status: 429 });
  }
  if (result.reason === "too-many") {
    return Response.json({ error: "too-many" }, { status: 429 });
  }
  if (result.reason === "send-failed") {
    // 502, because this is us or the network failing, not the customer. The
    // reason why the message failed is not sent back: it is our problem to read
    // in the logs, and naming a provider to a caller only helps somebody probing.
    return Response.json(
      { error: "send-failed", retryable: result.retryable },
      { status: 502 },
    );
  }
  return Response.json({ error: result.reason }, { status: 400 });
}
