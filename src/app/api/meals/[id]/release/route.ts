import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/memberAuth";
import { sendEmail } from "@/lib/email";
import { sendGroupMeMessage } from "@/lib/groupme";
import { formatMealTimeForClub } from "@/lib/time";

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
    include: { mealOption: true },
  });

  await notifyMembersOfOpenSpot({ meal, releasedBy: member, optionLabel: updated.mealOption?.label });

  return NextResponse.json({ ok: true, signup: updated });
}

async function notifyMembersOfOpenSpot({
  meal,
  releasedBy,
  optionLabel,
}: {
  meal: { id: string; title: string; servedAt: Date };
  releasedBy: { id: string; name: string };
  optionLabel?: string;
}) {
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const when = formatMealTimeForClub(meal.servedAt);
  const spotDescription = optionLabel ? `a ${optionLabel} spot` : "a spot";
  const text = `${releasedBy.name} just released ${spotDescription} for ${meal.title} (${when}) — first to sign up gets it!\n\n${appUrl}`;

  const otherMembers = await prisma.member.findMany({
    where: { id: { not: releasedBy.id } },
    select: { name: true, email: true },
  });

  await Promise.all([
    ...otherMembers.map((m) => sendEmail({ to: m.email, subject: `A spot opened up for ${meal.title}`, text })),
    sendGroupMeMessage(text),
  ]);
}
