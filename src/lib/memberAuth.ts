import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { isStaffAuthed } from "@/lib/staffAuth";

export const MEMBER_COOKIE = "member_id";

export async function setMemberCookie(id: string) {
  const store = await cookies();
  store.set(MEMBER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
}

export async function getCurrentMember() {
  const store = await cookies();
  const id = store.get(MEMBER_COOKIE)?.value;
  if (!id) return null;
  const member = await prisma.member.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      username: true,
      isAdmin: true,
      mustResetPassword: true,
    },
  });
  return member;
}

/** Staff (shared passcode) and members flagged isAdmin can both create/manage member accounts. */
export async function canManageMembers(): Promise<boolean> {
  if (await isStaffAuthed()) return true;
  const member = await getCurrentMember();
  return member?.isAdmin ?? false;
}
