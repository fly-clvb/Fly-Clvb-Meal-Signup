"use client";

import { useState } from "react";
import Image from "next/image";
import { useMember } from "@/components/MemberProvider";
import ForgotForm from "@/components/ForgotForm";

export default function AuthForm() {
  const { login } = useMember();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState<"username" | "password" | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const err = await login(username.trim(), password);
    setSubmitting(false);
    if (err) setError(err);
  }

  return (
    <div className="flex flex-col items-center text-center pt-10 pb-16">
      <Image src="/logo-mark.png" alt="" width={160} height={195} priority />
      <h1 className="font-display tracking-[0.3em] text-gold text-2xl mt-6">MEAL SIGN-UP</h1>

      {forgotMode ? (
        <ForgotForm mode={forgotMode} onBack={() => setForgotMode(null)} />
      ) : (
        <>
          <p className="text-muted mt-4 max-w-xs">
            Sign in to view the weekly menu and sign up for meals.
          </p>

          <form onSubmit={submit} className="w-full max-w-xs mt-8 space-y-3 text-left">
            <div>
              <label className="block text-xs tracking-wide text-muted mb-1">Username</label>
              <input
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="jsmith"
                autoComplete="username"
                className="w-full bg-ink-raised border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-xs tracking-wide text-muted mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full bg-ink-raised border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
              />
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gold hover:bg-gold-soft text-ink rounded py-2.5 text-sm font-display tracking-[0.2em] disabled:opacity-50"
            >
              {submitting ? "..." : "LOG-IN"}
            </button>
          </form>

          <div className="flex gap-3 mt-3 text-xs">
            <button onClick={() => setForgotMode("username")} className="text-gold hover:text-gold-soft hover:underline">
              Forgot username?
            </button>
            <span className="text-muted">·</span>
            <button onClick={() => setForgotMode("password")} className="text-gold hover:text-gold-soft hover:underline">
              Forgot password?
            </button>
          </div>

          <p className="text-xs text-muted mt-4">
            Don&apos;t have a login? Ask a staff member to set one up for you.
          </p>
        </>
      )}
    </div>
  );
}
