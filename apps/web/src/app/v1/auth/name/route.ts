import { saveName } from "@plazed/auth";
import { currentAccount, jsonBody, text } from "@/lib/session";

/** POST /v1/auth/name  { name } */
export async function POST(request: Request) {
  const account = await currentAccount();
  if (!account) return Response.json({ error: "signed-out" }, { status: 401 });

  const result = await saveName(account.id, text(await jsonBody(request), "name"));
  if (!result.ok) return Response.json({ error: result.reason }, { status: 400 });
  return Response.json({ ok: true });
}
