import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentMember, MEMBER_COOKIE } from "@/lib/memberAuth";

export async function GET() {
  const member = await getCurrentMember();
  return NextResponse.json({ member });
}

export async function DELETE() {
  const store = await cookies();
  store.delete(MEMBER_COOKIE);
  return NextResponse.json({ ok: true });
}
