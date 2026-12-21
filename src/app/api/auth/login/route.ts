import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { setMemberCookie } from "@/lib/memberAuth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!username || !password) {
    return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
  }

  const all = await prisma.member.findMany();
  const record = all.find((m) => m.username.toLowerCase() === username.toLowerCase());

  const genericError = NextResponse.json(
    { error: "Incorrect username or password." },
    { status: 401 }
  );

  if (!record) return genericError;

  const valid = await verifyPassword(password, record.passwordHash);
  if (!valid) return genericError;

  await setMemberCookie(record.id);
  return NextResponse.json({
    member: {
      id: record.id,
      name: record.name,
      username: record.username,
      isAdmin: record.isAdmin,
      mustResetPassword: record.mustResetPassword,
    },
  });
}
