import { checkUsername } from "@plazed/business";
import { currentAccount } from "@/lib/session";

/**
 * GET /v1/businesses/username?u=kofisgrill
 *
 * Whether a handle could be claimed, for the screen to say so while someone
 * types. Never a promise: between this answer and the insert, somebody else can
 * take it, and only the unique index settles that.
 *
 * Signed in only. Otherwise this is a free tool for reading off which handles
 * exist, one guess at a time, which is worth nothing to anybody but a scraper.
 */
export async function GET(request: Request): Promise<Response> {
  const account = await currentAccount();
  if (!account) return Response.json({ error: "signed-out" }, { status: 401 });

  const typed = new URL(request.url).searchParams.get("u") ?? "";
  const result = await checkUsername(typed);

  if (result.ok) return Response.json({ free: true, username: result.username });
  if (result.reason === "username-taken") return Response.json({ free: false, taken: true });
  return Response.json({ free: false, problem: result.problem });
}
