import { requestCode } from "@plazed/auth";
import { clientIp, jsonBody, text } from "@/lib/session";

/** POST /v1/auth/code  { phone } */
export async function POST(request: Request) {
  const body = await jsonBody(request);
  const result = await requestCode({
    phone: text(body, "phone"),
    ip: await clientIp(),
    // WhatsApp first with SMS as the fallback is O1 and is not built, so every
    // code is recorded as the channel it will eventually go out on.
    channel: "whatsapp",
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
  return Response.json({ error: result.reason }, { status: 400 });
}
