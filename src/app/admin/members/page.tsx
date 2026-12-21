"use client";

import RequireMember from "@/components/RequireMember";
import MembersPanel from "@/components/MembersPanel";

export default function AdminMembersPage() {
  return (
    <RequireMember>
      <div className="space-y-4">
        <h1 className="font-display tracking-wide text-gold text-xl">MEMBERS</h1>
        <MembersPanel />
      </div>
    </RequireMember>
  );
}
