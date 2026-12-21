import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { tokenMatchesStaffCode, staffCookieValue, STAFF_COOKIE } from "@/lib/staffAuth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const code = typeof body?.code === "string" ? body.code : "";

  if (!code || !tokenMatchesStaffCode(code)) {
    return NextResponse.json({ error: "Incorrect staff code." }, { status: 401 });
  }

  const store = await cookies();
  store.set(STAFF_COOKIE, staffCookieValue(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });

  return NextResponse.json({ ok: true });
}
