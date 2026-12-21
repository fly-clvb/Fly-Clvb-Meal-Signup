import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { consumeResetToken } from "@/lib/resetTokens";
import { setMemberCookie } from "@/lib/memberAuth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  if (!token) {
    return NextResponse.json({ error: "Missing reset token." }, { status: 400 });
  }
  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const member = await consumeResetToken(token);
  if (!member) {
    return NextResponse.json(
      { error: "That reset link is invalid or has expired. Request a new one." },
      { status: 400 }
    );
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.member.update({
    where: { id: member.id },
    data: { passwordHash, mustResetPassword: false },
  });

  await setMemberCookie(member.id);
  return NextResponse.json({ ok: true });
}
