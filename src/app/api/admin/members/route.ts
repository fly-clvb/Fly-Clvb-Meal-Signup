import { NextRequest, NextResponse } from "next/server";
import { DietaryRestriction } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { canManageMembers } from "@/lib/memberAuth";
import { isValidUsername, isValidEmail, isValidDietaryRestrictionList } from "@/lib/validation";

export async function GET() {
  if (!(await canManageMembers())) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  const members = await prisma.member.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      isAdmin: true,
      mustResetPassword: true,
      dietaryRestrictions: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ members });
}

export async function POST(req: NextRequest) {
  if (!(await canManageMembers())) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const isAdmin = body?.isAdmin === true;
  const dietaryRestrictions = isValidDietaryRestrictionList(body?.dietaryRestrictions)
    ? body.dietaryRestrictions
    : [];

  if (!name || name.length > 60) {
    return NextResponse.json({ error: "Enter a name." }, { status: 400 });
  }
  if (!isValidUsername(username)) {
    return NextResponse.json(
      { error: "Username must be 3-30 characters (letters, numbers, . _ -)." },
      { status: 400 }
    );
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const existing = await prisma.member.findMany({ select: { username: true, email: true } });
  const usernameTaken = existing.some(
    (m) => m.username.toLowerCase() === username.toLowerCase()
  );
  if (usernameTaken) {
    return NextResponse.json({ error: "That username is taken." }, { status: 409 });
  }
  const emailTaken = existing.some((m) => m.email.toLowerCase() === email.toLowerCase());
  if (emailTaken) {
    return NextResponse.json(
      { error: "That email is already connected to an account." },
      { status: 409 }
    );
  }

  const defaultPassword = process.env.DEFAULT_PASSWORD ?? "welcome123";
  const passwordHash = await hashPassword(defaultPassword);

  try {
    const member = await prisma.member.create({
      data: {
        name,
        username,
        email,
        passwordHash,
        isAdmin,
        mustResetPassword: true,
        dietaryRestrictions: dietaryRestrictions as DietaryRestriction[],
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        isAdmin: true,
        mustResetPassword: true,
        dietaryRestrictions: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ member, temporaryPassword: defaultPassword });
  } catch {
    return NextResponse.json({ error: "That username or email is taken." }, { status: 409 });
  }
}
