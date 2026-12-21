"use client";

import Link from "next/link";
import Image from "next/image";
import { useMember } from "@/components/MemberProvider";

export default function Header() {
  const { member, clear } = useMember();

  return (
    <header className="border-b border-ink-border bg-ink">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display tracking-[0.15em] text-gold text-sm">
          <Image src="/logo-mark.png" alt="" width={28} height={34} />
          MEAL SIGN-UP
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {member && (
            <span className="text-muted">
              Signed in as <span className="font-medium text-parchment">{member.name}</span>{" "}
              <Link href="/account" className="text-gold hover:text-gold-soft hover:underline ml-1">
                change password
              </Link>{" "}
              <button
                onClick={() => clear()}
                className="text-gold hover:text-gold-soft hover:underline ml-1"
              >
                switch
              </button>
            </span>
          )}
          {member && (
            <Link href="/history" className="text-muted hover:text-gold">
              Rate meals
            </Link>
          )}
          {member?.isAdmin && (
            <Link href="/admin/members" className="text-muted hover:text-gold">
              Members
            </Link>
          )}
          <Link href="/staff" className="text-muted hover:text-gold">
            Staff
          </Link>
        </div>
      </div>
    </header>
  );
}
