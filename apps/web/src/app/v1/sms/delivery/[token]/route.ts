import { handleDeliveryReport } from "@plazed/auth";
import { sameHash } from "@plazed/db";

/**
 * Where Arkesel reports what happened to a message.
 *
 *   /v1/sms/delivery/<secret>?sms_id=...&status=...
 *
 * The secret is a path segment because Arkesel appends its own query string, and
 * a URL that already carries one is a good way to discover how a provider joins
 * two together. Anyone on the internet can reach this address, so the secret is
 * the only thing between a stranger and marking every code dead.
 *
 * Their documentation does not say whether the call is a GET or a POST, so both
 * are accepted. Guessing wrong would mean losing every report silently.
 */
async function report(request: Request, token: string): Promise<Response> {
  const secret = process.env.SMS_CALLBACK_SECRET?.trim();

  // With no secret set there is no callback URL handed out either, so anything
  // arriving here is not ours. 404 rather than 401: an address that is not in
  // use should not confirm that it exists.
  if (!secret) return new Response("Not found", { status: 404 });
  if (!sameHash(token, secret)) return new Response("Not found", { status: 404 });

  const url = new URL(request.url);
  const result = await handleDeliveryReport({
    messageId: url.searchParams.get("sms_id") ?? "",
    status: url.searchParams.get("status") ?? "",
  });

  if (!result.ok) return Response.json({ error: result.reason }, { status: 400 });

  /**
   * Always 200, including for a report about a code we no longer hold. A
   * provider that gets an error back may retry for hours or give up on the
   * callback altogether, and neither helps: a report we cannot match is not a
   * failure on their side.
   */
  return Response.json({ ok: true });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
): Promise<Response> {
  return report(request, (await params).token);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
): Promise<Response> {
  return report(request, (await params).token);
}
