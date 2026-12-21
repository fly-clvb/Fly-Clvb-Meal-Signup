"use client";

import { useCallback, useEffect, useState } from "react";

type MemberRow = {
  id: string;
  name: string;
  username: string;
  email: string;
  isAdmin: boolean;
  mustResetPassword: boolean;
  createdAt: string;
};

export default function MembersPanel() {
  const [members, setMembers] = useState<MemberRow[] | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    fetch("/api/admin/members").then(async (res) => {
      if (res.status === 403) {
        setForbidden(true);
        return;
      }
      const data = await res.json();
      setMembers(data.members);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createMember(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    const res = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, email, isAdmin }),
    });
    const data = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    setNotice(
      `Created "${data.member.username}" — temporary password: ${data.temporaryPassword}. Share this with them so they can log in and set their own password.`
    );
    setName("");
    setUsername("");
    setEmail("");
    setIsAdmin(false);
    load();
  }

  async function toggleAdmin(member: MemberRow) {
    await fetch(`/api/admin/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAdmin: !member.isAdmin }),
    });
    load();
  }

  async function resetPassword(member: MemberRow) {
    if (!confirm(`Reset ${member.name}'s password back to the default temporary password?`)) return;
    const res = await fetch(`/api/admin/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetPassword: true }),
    });
    const data = await res.json();
    setNotice(
      `Reset "${member.username}"'s password — temporary password: ${data.temporaryPassword}.`
    );
    load();
  }

  if (forbidden) {
    return (
      <p className="text-sm text-muted">
        You don&apos;t have permission to manage member accounts.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={createMember} className="bg-ink-raised border border-ink-border rounded-lg p-5 space-y-3">
        <h2 className="font-display tracking-wide text-gold">ADD A MEMBER</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs tracking-wide text-muted mb-1">Full name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Smith"
              className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-xs tracking-wide text-muted mb-1">Username</label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="jsmith"
              className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs tracking-wide text-muted mb-1">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@example.com"
              className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-parchment/90">
          <input
            type="checkbox"
            checked={isAdmin}
            onChange={(e) => setIsAdmin(e.target.checked)}
            className="accent-gold"
          />
          Can this account create and manage other member accounts?
        </label>
        {error && <p className="text-sm text-danger">{error}</p>}
        {notice && <p className="text-sm text-gold-soft">{notice}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="bg-gold hover:bg-gold-soft text-ink rounded px-4 py-2 text-sm font-display tracking-wide disabled:opacity-50"
        >
          {submitting ? "Adding…" : "ADD MEMBER"}
        </button>
      </form>

      <div className="bg-ink-raised border border-ink-border rounded-lg p-5">
        <h2 className="font-display tracking-wide text-gold mb-3">MEMBERS</h2>
        {members === null && <p className="text-sm text-muted">Loading…</p>}
        {members?.length === 0 && <p className="text-sm text-muted">No members yet.</p>}
        <ul className="divide-y divide-ink-border">
          {members?.map((m) => (
            <li key={m.id} className="py-2 flex items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-medium text-parchment">
                  {m.name} <span className="text-muted">@{m.username}</span>
                </p>
                <p className="text-xs text-muted">{m.email}</p>
                <p className="text-xs text-muted">
                  {m.isAdmin && "Admin"}
                  {m.isAdmin && m.mustResetPassword && " · "}
                  {m.mustResetPassword && "Needs to set a password"}
                </p>
              </div>
              <div className="flex gap-2 whitespace-nowrap">
                <button
                  onClick={() => toggleAdmin(m)}
                  className="text-xs text-gold hover:text-gold-soft hover:underline"
                >
                  {m.isAdmin ? "Remove admin" : "Make admin"}
                </button>
                <button
                  onClick={() => resetPassword(m)}
                  className="text-xs text-danger hover:underline"
                >
                  Reset password
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
