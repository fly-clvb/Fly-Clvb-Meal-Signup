import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { MEMBER_COOKIE } from "@/lib/memberAuth";

export async function POST(req: NextRequest) {
  const store = await cookies();
  const id = store.get(MEMBER_COOKIE)?.value;
  if (!id) {
    return NextResponse.json({ error: "Log in first." }, { status: 401 });
  }

  const record = await prisma.member.findUnique({ where: { id } });
  if (!record) {
    return NextResponse.json({ error: "Log in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  const valid = await verifyPassword(currentPassword, record.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
  }
  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(newPassword);
  const member = await prisma.member.update({
    where: { id },
    data: { passwordHash, mustResetPassword: false },
    select: { id: true, name: true, username: true, isAdmin: true, mustResetPassword: true },
  });

  return NextResponse.json({ member });
}
