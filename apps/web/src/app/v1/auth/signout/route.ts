import { endSession } from "@plazed/auth";
import { clearSessionCookie, sessionToken } from "@/lib/session";

/** POST /v1/auth/signout */
export async function POST() {
  const token = await sessionToken();
  if (token) await endSession(token);
  await clearSessionCookie();
  return Response.json({ ok: true });
}
