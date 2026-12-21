import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isStaffAuthed } from "@/lib/staffAuth";
import { defaultDeadline } from "@/lib/time";

export async function GET() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const staff = await isStaffAuthed();

  const meals = await prisma.meal.findMany({
    where: { servedAt: { gte: startOfToday } },
    orderBy: { servedAt: "asc" },
    include: {
      options: true,
      signups: {
        include: {
          member: staff
            ? { select: { id: true, name: true, dietaryRestrictions: true } }
            : { select: { id: true, name: true } },
          releasedBy: { select: { id: true, name: true } },
          mealOption: true,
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
  const optionLabels: string[] = Array.isArray(body?.options)
    ? body.options
        .filter((o: unknown): o is string => typeof o === "string")
        .map((o: string) => o.trim())
        .filter((o: string) => o.length > 0)
    : [];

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
      options: optionLabels.length > 0 ? { create: optionLabels.map((label) => ({ label })) } : undefined,
    },
    include: { options: true },
  });

  return NextResponse.json({ meal });
}
