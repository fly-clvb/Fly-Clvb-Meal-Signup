"use client";

import { useState } from "react";
import { useMember } from "@/components/MemberProvider";

export default function SetPasswordForm({
  forced,
  onDone,
}: {
  forced: boolean;
  onDone?: () => void;
}) {
  const { setPassword } = useMember();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("New passwords don't match.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const err = await setPassword(currentPassword, newPassword);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    onDone?.();
  }

  return (
    <div className="bg-ink-raised border border-ink-border rounded-lg p-6 max-w-sm mx-auto mt-10">
      <h1 className="font-display tracking-wide text-gold text-lg mb-1">SET YOUR PASSWORD</h1>
      <p className="text-sm text-muted mb-4">
        {forced
          ? "You're using a temporary password. Choose a new one to continue."
          : "Change your password below."}
      </p>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-xs tracking-wide text-muted mb-1">
            {forced ? "Temporary password" : "Current password"}
          </label>
          <input
            autoFocus
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="block text-xs tracking-wide text-muted mb-1">New password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="block text-xs tracking-wide text-muted mb-1">Confirm new password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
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
