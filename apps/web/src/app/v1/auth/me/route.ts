import { currentAccount } from "@/lib/session";

/** GET /v1/auth/me */
export async function GET() {
  const account = await currentAccount();
  if (!account) return Response.json({ error: "signed-out" }, { status: 401 });
  return Response.json({
    phone: account.phone,
    name: account.name,
    birthday: account.birthday,
  });
}
