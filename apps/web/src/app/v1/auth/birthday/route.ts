import { saveBirthday } from "@plazed/auth";
import { currentAccount, jsonBody, text } from "@/lib/session";

/** POST /v1/auth/birthday  { birthday } as YYYY-MM-DD */
export async function POST(request: Request) {
  const account = await currentAccount();
  if (!account) return Response.json({ error: "signed-out" }, { status: 401 });

  const result = await saveBirthday(account.id, text(await jsonBody(request), "birthday"));
  if (!result.ok) return Response.json({ error: result.reason }, { status: 400 });
  return Response.json({ ok: true });
}
