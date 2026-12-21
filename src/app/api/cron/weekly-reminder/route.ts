import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export async function GET(req: NextRequest) {
  const expected = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (!expected || authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const weekFromNow = new Date(now.getTime() + WEEK_MS);

  const upcomingMealCount = await prisma.meal.count({
    where: { servedAt: { gt: now, lte: weekFromNow } },
  });

  if (upcomingMealCount === 0) {
    return NextResponse.json({ sent: false, reason: "No meals posted for the upcoming week." });
  }

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const members = await prisma.member.findMany({ select: { name: true, email: true } });

  let sent = 0;
  for (const member of members) {
    await sendEmail({
      to: member.email,
      subject: "Sign up for this week's meals",
      text: `Hi ${member.name},\n\nThis week's meals are posted — sign up before spots close.\n\n${appUrl}\n\n— Meal Sign-Up`,
    });
    sent += 1;
  }

  return NextResponse.json({ sent: true, memberCount: sent, upcomingMealCount });
}
