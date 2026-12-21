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

  if (new Date() >= meal.signupDeadline) {
    return NextResponse.json(
      { error: "Signups are closed for this meal. Check for a released spot to claim." },
      { status: 409 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const mealOptionId = typeof body?.mealOptionId === "string" ? body.mealOptionId : null;

  if (meal.options.length > 0) {
    const valid = meal.options.some((o) => o.id === mealOptionId);
    if (!valid) {
      return NextResponse.json(
        { error: "Choose one of the meal options to sign up." },
        { status: 400 }
      );
    }
  }

  try {
    const signup = await prisma.signup.create({
      data: {
        mealId,
        memberId: member.id,
        status: "ACTIVE",
        mealOptionId: meal.options.length > 0 ? mealOptionId : null,
      },
    });
    return NextResponse.json({ signup });
  } catch {
    return NextResponse.json({ error: "You're already signed up." }, { status: 409 });
  }
}
