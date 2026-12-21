import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/memberAuth";
import { isValidRating, isValidWouldSeeAgain } from "@/lib/validation";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Log in first." }, { status: 401 });
  }
  const { id: mealId } = await params;

  const meal = await prisma.meal.findUnique({ where: { id: mealId } });
  if (!meal) {
    return NextResponse.json({ error: "Meal not found." }, { status: 404 });
  }
  if (meal.servedAt > new Date()) {
    return NextResponse.json({ error: "This meal hasn't happened yet." }, { status: 409 });
  }

  const body = await req.json().catch(() => null);
  const rating = body?.rating;
  const wouldSeeAgain = body?.wouldSeeAgain;
  const comment = typeof body?.comment === "string" ? body.comment.trim() : "";

  if (!isValidRating(rating)) {
    return NextResponse.json({ error: "Rating must be 0-5." }, { status: 400 });
  }
  if (!isValidWouldSeeAgain(wouldSeeAgain)) {
    return NextResponse.json({ error: "Invalid answer for 'would see again'." }, { status: 400 });
  }
  if (comment.length > 2000) {
    return NextResponse.json({ error: "Comment is too long." }, { status: 400 });
  }

  const review = await prisma.review.upsert({
    where: { mealId_memberId: { mealId, memberId: member.id } },
    create: { mealId, memberId: member.id, rating, wouldSeeAgain, comment: comment || null },
    update: { rating, wouldSeeAgain, comment: comment || null },
  });

  return NextResponse.json({ review });
}
