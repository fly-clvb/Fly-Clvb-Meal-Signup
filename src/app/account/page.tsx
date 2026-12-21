"use client";

import { useState } from "react";
import RequireMember from "@/components/RequireMember";
import SetPasswordForm from "@/components/SetPasswordForm";

export default function AccountPage() {
  const [done, setDone] = useState(false);

  return (
    <RequireMember>
      {done ? (
        <p className="text-center text-sm text-gold-soft mt-10">Password updated.</p>
      ) : (
        <SetPasswordForm forced={false} onDone={() => setDone(true)} />
      )}
    </RequireMember>
  );
}
