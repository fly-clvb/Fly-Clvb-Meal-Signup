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

  const signup = await prisma.signup.findUnique({
    where: { mealId_memberId: { mealId, memberId: member.id } },
  });
  if (!signup || signup.status !== "ACTIVE") {
    return NextResponse.json({ error: "You're not signed up for this meal." }, { status: 409 });
  }

  const deadlinePassed = new Date() >= meal.signupDeadline;

  if (!deadlinePassed) {
    await prisma.signup.delete({ where: { id: signup.id } });
    return NextResponse.json({ ok: true, removed: true });
  }

  const updated = await prisma.signup.update({
    where: { id: signup.id },
    data: { memberId: null, status: "OPEN", releasedById: member.id },
  });
  return NextResponse.json({ ok: true, signup: updated });
}
