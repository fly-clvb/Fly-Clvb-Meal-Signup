import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/memberAuth";

export async function GET() {
  const member = await getCurrentMember();

  const meals = await prisma.meal.findMany({
    where: { servedAt: { lt: new Date() } },
    orderBy: { servedAt: "desc" },
    take: 30,
    include: {
      reviews: { where: { memberId: member?.id ?? "__none__" } },
      _count: { select: { reviews: true } },
    },
  });

  const result = meals.map((meal) => ({
    id: meal.id,
    title: meal.title,
    description: meal.description,
    servedAt: meal.servedAt,
    reviewCount: meal._count.reviews,
    myReview: meal.reviews[0] ?? null,
  }));

  return NextResponse.json({ meals: result });
}
