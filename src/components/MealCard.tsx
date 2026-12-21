"use client";

import { useState } from "react";
import { MealDTO } from "@/lib/types";
import { formatMealTime, formatDeadline } from "@/lib/time";

export default function MealCard({
  meal,
  memberId,
  onChanged,
}: {
  meal: MealDTO;
  memberId: string;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRoster, setShowRoster] = useState(false);

  const active = meal.signups.filter((s) => s.status === "ACTIVE");
  const open = meal.signups.filter((s) => s.status === "OPEN");
  const mine = active.find((s) => s.member?.id === memberId);
  const deadlinePassed = new Date() >= new Date(meal.signupDeadline);

  async function act(path: "signup" | "release" | "claim") {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/meals/${meal.id}/${path}`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    onChanged();
  }

  return (
    <div className="bg-ink-raised border border-ink-border rounded-lg p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display tracking-wide text-parchment text-base">{meal.title}</h2>
          <p className="text-sm text-muted">{formatMealTime(meal.servedAt)}</p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded whitespace-nowrap border ${
            deadlinePassed
              ? "border-ink-border text-muted"
              : "border-gold-dim text-gold-soft"
          }`}
        >
          {deadlinePassed ? "Signups closed" : `Closes ${formatDeadline(meal.signupDeadline)}`}
        </span>
      </div>

      {meal.description && (
        <p className="text-sm text-parchment/90 mt-3 whitespace-pre-wrap">{meal.description}</p>
      )}

      <div className="mt-4 flex items-center justify-between text-sm">
        <button
          onClick={() => setShowRoster((v) => !v)}
          className="text-muted hover:text-gold underline-offset-2 hover:underline"
        >
          {active.length} signed up {showRoster ? "▲" : "▼"}
        </button>
        {mine && <span className="text-gold font-medium">You&apos;re in</span>}
      </div>

      {showRoster && (
        <ul className="mt-2 text-sm text-muted list-disc list-inside space-y-0.5">
          {active.length === 0 && <li className="list-none text-muted/60">No one yet</li>}
          {active.map((s) => (
            <li key={s.id}>{s.member?.name}</li>
          ))}
        </ul>
      )}

      {error && <p className="text-sm text-danger mt-3">{error}</p>}

      <div className="mt-4 flex gap-2">
        {mine ? (
          <button
            onClick={() => act("release")}
            disabled={busy}
            className="text-sm px-3 py-1.5 rounded border border-gold-dim text-gold-soft hover:bg-ink disabled:opacity-50"
          >
            Release my spot
          </button>
        ) : !deadlinePassed ? (
          <button
            onClick={() => act("signup")}
            disabled={busy}
            className="text-sm px-3 py-1.5 rounded bg-gold hover:bg-gold-soft text-ink font-medium disabled:opacity-50"
          >
            Sign up
          </button>
        ) : open.length > 0 ? (
          <button
            onClick={() => act("claim")}
            disabled={busy}
            className="text-sm px-3 py-1.5 rounded bg-gold hover:bg-gold-soft text-ink font-medium disabled:opacity-50"
          >
            Claim open spot ({open.length} available)
          </button>
        ) : (
          <span className="text-sm text-muted/60">No open spots</span>
        )}
      </div>
    </div>
  );
}
