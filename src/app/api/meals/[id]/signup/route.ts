import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/memberAuth";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Tell us your name first." }, { status: 401 });
  }
  const { id: mealId } = await params;

  const meal = await prisma.meal.findUnique({ where: { id: mealId } });
  if (!meal) {
    return NextResponse.json({ error: "Meal not found." }, { status: 404 });
  }

  if (new Date() >= meal.signupDeadline) {
    return NextResponse.json(
      { error: "Signups are closed for this meal. Check for a released spot to claim." },
      { status: 409 }
    );
  }

  try {
    const signup = await prisma.signup.create({
      data: { mealId, memberId: member.id, status: "ACTIVE" },
    });
    return NextResponse.json({ signup });
  } catch {
    return NextResponse.json({ error: "You're already signed up." }, { status: 409 });
  }
}
