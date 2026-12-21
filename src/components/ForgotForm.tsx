"use client";

import { useState } from "react";

export default function ForgotForm({
  mode,
  onBack,
}: {
  mode: "username" | "password";
  onBack: () => void;
}) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const endpoint = mode === "username" ? "/api/auth/forgot-username" : "/api/auth/forgot-password";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    setSubmitting(false);
    setMessage(data.message ?? "If that email is on file, we've sent you a message.");
  }

  return (
    <div className="w-full max-w-xs mt-8 text-left">
      <h2 className="font-display tracking-wide text-gold text-sm mb-1">
        {mode === "username" ? "FORGOT USERNAME" : "FORGOT PASSWORD"}
      </h2>
      <p className="text-sm text-muted mb-4">
        {mode === "username"
          ? "Enter the email connected to your account and we'll send you your username."
          : "Enter the email connected to your account and we'll send you a link to reset your password."}
      </p>
      {message ? (
        <p className="text-sm text-gold-soft">{message}</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-xs tracking-wide text-muted mb-1">Email</label>
            <input
              autoFocus
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="w-full bg-ink-raised border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gold hover:bg-gold-soft text-ink rounded py-2.5 text-sm font-display tracking-[0.2em] disabled:opacity-50"
          >
            {submitting ? "..." : "SEND"}
          </button>
        </form>
      )}
      <button onClick={onBack} className="text-xs text-muted hover:text-gold mt-4">
        ← Back to log in
      </button>
    </div>
  );
}
