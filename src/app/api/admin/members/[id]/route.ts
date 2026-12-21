import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { canManageMembers } from "@/lib/memberAuth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await canManageMembers())) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);

  const data: Record<string, unknown> = {};
  if (typeof body?.isAdmin === "boolean") {
    data.isAdmin = body.isAdmin;
  }
  if (body?.resetPassword === true) {
    const defaultPassword = process.env.DEFAULT_PASSWORD ?? "welcome123";
    data.passwordHash = await hashPassword(defaultPassword);
    data.mustResetPassword = true;
  }

  const member = await prisma.member.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      username: true,
      isAdmin: true,
      mustResetPassword: true,
      createdAt: true,
    },
  });

  const temporaryPassword = body?.resetPassword === true
    ? process.env.DEFAULT_PASSWORD ?? "welcome123"
    : undefined;

  return NextResponse.json({ member, temporaryPassword });
}
