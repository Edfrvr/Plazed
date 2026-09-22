import { startBusiness } from "@plazed/business";
import { businessesOwnedBy } from "@plazed/db";
import { currentAccount, jsonBody, text } from "@/lib/session";

/** GET /v1/businesses  the businesses you own */
export async function GET(): Promise<Response> {
  const account = await currentAccount();
  if (!account) return Response.json({ error: "signed-out" }, { status: 401 });

  const businesses = await businessesOwnedBy(account.id);
  return Response.json({ businesses });
}

/** POST /v1/businesses  { name, username, category, area } */
export async function POST(request: Request): Promise<Response> {
  const account = await currentAccount();
  if (!account) return Response.json({ error: "signed-out" }, { status: 401 });

  const body = await jsonBody(request);
  const result = await startBusiness({
    ownerAccountId: account.id,
    name: text(body, "name"),
    username: text(body, "username"),
    category: text(body, "category") || null,
    area: text(body, "area"),
  });

  if (result.ok) {
    return Response.json({ business: result.business }, { status: 201 });
  }

  // 409 for a handle somebody else has, because it is not a badly formed
  // request: it was fine and the answer is that it is gone.
  if (result.reason === "username-taken") {
    return Response.json({ error: result.reason }, { status: 409 });
  }
  if (result.reason === "bad-username") {
    return Response.json({ error: result.reason, problem: result.problem }, { status: 400 });
  }
  return Response.json({ error: result.reason }, { status: 400 });
}
