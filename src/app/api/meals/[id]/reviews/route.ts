import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isStaffAuthed } from "@/lib/staffAuth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isStaffAuthed())) {
    return NextResponse.json({ error: "Staff access required." }, { status: 403 });
  }
  const { id: mealId } = await params;

  const reviews = await prisma.review.findMany({
    where: { mealId },
    orderBy: { createdAt: "asc" },
    include: { member: { select: { id: true, name: true } } },
  });

  return NextResponse.json({ reviews });
}
