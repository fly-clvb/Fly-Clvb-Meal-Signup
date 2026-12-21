import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isStaffAuthed } from "@/lib/staffAuth";
import { defaultDeadline } from "@/lib/time";

export async function GET() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const meals = await prisma.meal.findMany({
    where: { servedAt: { gte: startOfToday } },
    orderBy: { servedAt: "asc" },
    include: {
      signups: {
        include: {
          member: { select: { id: true, name: true } },
          releasedBy: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return NextResponse.json({ meals });
}

export async function POST(req: NextRequest) {
  if (!(await isStaffAuthed())) {
    return NextResponse.json({ error: "Staff access required." }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description =
    typeof body?.description === "string" ? body.description.trim() : null;
  const servedAtRaw = body?.servedAt;

  if (!title || !servedAtRaw) {
    return NextResponse.json(
      { error: "Title and date/time are required." },
      { status: 400 }
    );
  }

  const servedAt = new Date(servedAtRaw);
  if (Number.isNaN(servedAt.getTime())) {
    return NextResponse.json({ error: "Invalid date/time." }, { status: 400 });
  }

  const signupDeadline = body?.signupDeadline
    ? new Date(body.signupDeadline)
    : defaultDeadline(servedAt);

  const meal = await prisma.meal.create({
    data: {
      title,
      description,
      servedAt,
      signupDeadline,
    },
  });

  return NextResponse.json({ meal });
}
