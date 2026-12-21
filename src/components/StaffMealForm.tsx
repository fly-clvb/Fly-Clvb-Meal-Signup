"use client";

import { useState } from "react";

export default function StaffMealForm({ onCreated }: { onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [servedAt, setServedAt] = useState("");
  const [signupDeadline, setSignupDeadline] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const options = optionsText
      .split(",")
      .map((o) => o.trim())
      .filter((o) => o.length > 0);
    const res = await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || null,
        servedAt,
        signupDeadline: signupDeadline || undefined,
        options,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    setTitle("");
    setDescription("");
    setServedAt("");
    setSignupDeadline("");
    setOptionsText("");
    onCreated();
  }

  return (
    <form onSubmit={submit} className="bg-ink-raised border border-ink-border rounded-lg p-5 space-y-3">
      <h2 className="font-display tracking-wide text-gold">ADD A MEAL</h2>
      <div>
        <label className="block text-xs tracking-wide text-muted mb-1">Title</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Monday Lunch"
          className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
        />
      </div>
      <div>
        <label className="block text-xs tracking-wide text-muted mb-1">Menu / description (optional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What's being served"
          rows={2}
          className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs tracking-wide text-muted mb-1">Meal date &amp; time</label>
          <input
            required
            type="datetime-local"
            value={servedAt}
            onChange={(e) => setServedAt(e.target.value)}
            className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment [color-scheme:dark] focus:outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="block text-xs tracking-wide text-muted mb-1">
            Signup deadline (optional, default 8:30am same day)
          </label>
          <input
            type="datetime-local"
            value={signupDeadline}
            onChange={(e) => setSignupDeadline(e.target.value)}
            className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment [color-scheme:dark] focus:outline-none focus:border-gold"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs tracking-wide text-muted mb-1">
          Meal options (optional — e.g. for Wednesday&apos;s meat/fish choice)
        </label>
        <input
          value={optionsText}
          onChange={(e) => setOptionsText(e.target.value)}
          placeholder="Meat, Fish"
          className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
        />
        <p className="text-xs text-muted mt-1">
          Comma-separated. Leave blank for a normal meal with no choice. If set, members pick one
          option when they sign up.
        </p>
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="bg-gold hover:bg-gold-soft text-ink rounded px-4 py-2 text-sm font-display tracking-wide disabled:opacity-50"
      >
        {submitting ? "Adding…" : "ADD MEAL"}
      </button>
    </form>
  );
}
