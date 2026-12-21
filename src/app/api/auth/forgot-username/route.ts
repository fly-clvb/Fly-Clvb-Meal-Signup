import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

const GENERIC_RESPONSE = {
  ok: true,
  message: "If that email is on file, we've sent the username to it.",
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
    await sendEmail({
      to: member.email,
      subject: "Your Meal Sign-Up username",
      text: `Hi ${member.name},\n\nYour username is: ${member.username}\n\nYou can log in at the Meal Sign-Up site with this username.\n\nIf you didn't request this, you can ignore this email.`,
    });
  }

  return NextResponse.json(GENERIC_RESPONSE);
}
