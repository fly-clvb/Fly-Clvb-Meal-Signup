import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isStaffAuthed } from "@/lib/staffAuth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isStaffAuthed())) {
    return NextResponse.json({ error: "Staff access required." }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);

  const data: Record<string, unknown> = {};
  if (typeof body?.title === "string") data.title = body.title.trim();
  if (typeof body?.description === "string" || body?.description === null) {
    data.description = body.description?.trim() || null;
  }
  if (body?.servedAt) data.servedAt = new Date(body.servedAt);
  if (body?.signupDeadline) data.signupDeadline = new Date(body.signupDeadline);

  const meal = await prisma.meal.update({ where: { id }, data });
  return NextResponse.json({ meal });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isStaffAuthed())) {
    return NextResponse.json({ error: "Staff access required." }, { status: 403 });
  }
  const { id } = await params;
  await prisma.meal.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
