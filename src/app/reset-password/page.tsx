"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useMember } from "@/components/MemberProvider";

function ResetPasswordForm() {
  const router = useRouter();
  const { refresh } = useMember();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    setDone(true);
    await refresh();
    setTimeout(() => {
      router.push("/");
    }, 1200);
  }

  if (!token) {
    return (
      <p className="text-center text-sm text-danger mt-10 max-w-sm mx-auto">
        This reset link is missing its token. Request a new one from the log-in page.
      </p>
    );
  }

  if (done) {
    return (
      <p className="text-center text-sm text-gold-soft mt-10">Password updated — redirecting…</p>
    );
  }

  return (
    <div className="flex flex-col items-center text-center pt-10">
      <Image src="/logo-mark.png" alt="" width={120} height={146} />
      <h1 className="font-display tracking-wide text-gold text-xl mt-4">RESET PASSWORD</h1>
      <form onSubmit={submit} className="w-full max-w-xs mt-6 space-y-3 text-left">
        <div>
          <label className="block text-xs tracking-wide text-muted mb-1">New password</label>
          <input
            autoFocus
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            className="w-full bg-ink-raised border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="block text-xs tracking-wide text-muted mb-1">Confirm new password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            className="w-full bg-ink-raised border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
          />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-gold hover:bg-gold-soft text-ink rounded py-2.5 text-sm font-display tracking-[0.2em] disabled:opacity-50"
        >
          {submitting ? "..." : "SET PASSWORD"}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
