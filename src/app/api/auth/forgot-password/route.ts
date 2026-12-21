import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { createResetToken } from "@/lib/resetTokens";

const GENERIC_RESPONSE = {
  ok: true,
  message: "If that email is on file, we've sent a password reset link to it.",
};

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  if (!email) {
    return NextResponse.json(GENERIC_RESPONSE);
  }

  const all = await prisma.member.findMany();
  const member = all.find((m) => m.email.toLowerCase() === email.toLowerCase());

  if (member) {
    const token = await createResetToken(member.id);
    const appUrl = process.env.APP_URL ?? "http://localhost:3000";
    const resetLink = `${appUrl}/reset-password?token=${token}`;

    await sendEmail({
      to: member.email,
      subject: "Reset your Meal Sign-Up password",
      text: `Hi ${member.name},\n\nSomeone requested a password reset for your account (username: ${member.username}).\n\nReset your password here (this link expires in 1 hour):\n${resetLink}\n\nIf you didn't request this, you can ignore this email.`,
    });
  }

  return NextResponse.json(GENERIC_RESPONSE);
}
