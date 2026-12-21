import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/memberAuth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Tell us your name first." }, { status: 401 });
  }
  const { id: mealId } = await params;

  const meal = await prisma.meal.findUnique({
    where: { id: mealId },
    include: { options: true },
  });
  if (!meal) {
    return NextResponse.json({ error: "Meal not found." }, { status: 404 });
  }

  const myExisting = await prisma.signup.findUnique({
    where: { mealId_memberId: { mealId, memberId: member.id } },
  });
  if (myExisting && myExisting.status === "ACTIVE") {
    return NextResponse.json({ error: "You're already signed up." }, { status: 409 });
  }

  const body = await req.json().catch(() => ({}));
  const mealOptionId = typeof body?.mealOptionId === "string" ? body.mealOptionId : null;

  if (meal.options.length > 0 && !meal.options.some((o) => o.id === mealOptionId)) {
    return NextResponse.json(
      { error: "Choose which meal option's open spot to claim." },
      { status: 400 }
    );
  }

  const openSlot = await prisma.signup.findFirst({
    where: {
      mealId,
      status: "OPEN",
      memberId: null,
      mealOptionId: meal.options.length > 0 ? mealOptionId : null,
    },
    orderBy: { createdAt: "asc" },
  });
  if (!openSlot) {
    return NextResponse.json({ error: "No released spots are available." }, { status: 409 });
  }

  try {
    const signup = await prisma.signup.update({
      where: { id: openSlot.id },
      data: { memberId: member.id, status: "ACTIVE" },
    });
    return NextResponse.json({ signup });
  } catch {
    return NextResponse.json(
      { error: "That spot was just claimed by someone else. Try again." },
      { status: 409 }
    );
  }
}
