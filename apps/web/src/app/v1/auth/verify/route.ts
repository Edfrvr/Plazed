import { startSession, verifyCode } from "@plazed/auth";
import { jsonBody, setSessionCookie, text, userAgent } from "@/lib/session";

/** POST /v1/auth/verify  { phone, code } */
export async function POST(request: Request) {
  const body = await jsonBody(request);
  const result = await verifyCode({ phone: text(body, "phone"), code: text(body, "code") });

  if (!result.ok) {
    const status = result.reason === "too-many-attempts" ? 429 : 400;
    const extra = result.reason === "wrong" ? { attemptsLeft: result.attemptsLeft } : {};
    return Response.json({ error: result.reason, ...extra }, { status });
  }

  const session = await startSession(result.account.id, await userAgent());
  await setSessionCookie(session.token, session.expiresAt);

  // The screens after this one depend on what the account is still missing, so
  // the app is told rather than made to guess.
  return Response.json({
    name: result.account.name,
    birthday: result.account.birthday,
  });
}
