"use client";

import { useCallback, useEffect, useState } from "react";
import StaffMealForm from "@/components/StaffMealForm";
import MembersPanel from "@/components/MembersPanel";
import StaffReviewsPanel from "@/components/StaffReviewsPanel";
import DietaryBadges from "@/components/DietaryBadges";
import { MealDTO } from "@/lib/types";
import { formatMealTime, formatDeadline } from "@/lib/time";

export default function StaffPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [code, setCode] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [meals, setMeals] = useState<MealDTO[] | null>(null);

  const checkSession = useCallback(() => {
    fetch("/api/staff/session")
      .then((r) => r.json())
      .then((d) => setAuthed(d.authed));
  }, []);

  const loadMeals = useCallback(() => {
    fetch("/api/meals")
      .then((r) => r.json())
      .then((d) => setMeals(d.meals));
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (authed) loadMeals();
  }, [authed, loadMeals]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch("/api/staff/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setLoginError(data.error ?? "Incorrect code.");
      return;
    }
    setCode("");
    setAuthed(true);
  }

  async function logout() {
    await fetch("/api/staff/logout", { method: "POST" });
    setAuthed(false);
  }

  async function deleteMeal(id: string) {
    if (!confirm("Delete this meal and all its sign-ups?")) return;
    await fetch(`/api/meals/${id}`, { method: "DELETE" });
    loadMeals();
  }

  if (authed === null) return null;

  if (!authed) {
    return (
      <div className="bg-ink-raised border border-ink-border rounded-lg p-6 max-w-sm mx-auto mt-10">
        <h1 className="font-display tracking-wide text-gold text-lg mb-1">STAFF ACCESS</h1>
        <p className="text-sm text-muted mb-4">Enter the staff code to manage meals.</p>
        <form onSubmit={login} className="space-y-3">
          <input
            autoFocus
            type="password"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Staff code"
            className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
          />
          {loginError && <p className="text-sm text-danger">{loginError}</p>}
          <button
            type="submit"
            className="w-full bg-gold hover:bg-gold-soft text-ink rounded py-2.5 text-sm font-display tracking-[0.2em]"
          >
            ENTER
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display tracking-wide text-gold text-xl">STAFF DASHBOARD</h1>
        <button onClick={logout} className="text-sm text-muted hover:text-gold hover:underline">
          Log out
        </button>
      </div>

      <StaffMealForm onCreated={loadMeals} />

      <div className="space-y-4">
        <h2 className="font-display tracking-wide text-gold">UPCOMING MEALS</h2>
        {meals?.length === 0 && (
          <p className="text-sm text-muted">No meals posted yet.</p>
        )}
        {meals?.map((meal) => {
          const active = meal.signups.filter((s) => s.status === "ACTIVE");
          const open = meal.signups.filter((s) => s.status === "OPEN");
          const deadlinePassed = new Date() >= new Date(meal.signupDeadline);
          return (
            <div key={meal.id} className="bg-ink-raised border border-ink-border rounded-lg p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display tracking-wide text-parchment">{meal.title}</h3>
                  <p className="text-sm text-muted">{formatMealTime(meal.servedAt)}</p>
                  <p className="text-xs text-muted/80 mt-0.5">
                    Signups {deadlinePassed ? "closed" : "close"} {formatDeadline(meal.signupDeadline)}
                  </p>
                </div>
                <button
                  onClick={() => deleteMeal(meal.id)}
                  className="text-xs text-danger hover:underline whitespace-nowrap"
                >
                  Delete
                </button>
              </div>

              {meal.description && (
                <p className="text-sm text-parchment/90 mt-2">{meal.description}</p>
              )}

              <p className="text-sm font-medium text-parchment mt-4">{active.length} signed up</p>
              {meal.options.length > 0 && (
                <p className="text-xs text-muted mb-1">
                  {meal.options
                    .map(
                      (opt) =>
                        `${opt.label}: ${active.filter((s) => s.mealOption?.id === opt.id).length}`
                    )
                    .join(" · ")}
                </p>
              )}
              <ul className="text-sm text-muted list-disc list-inside mt-1 space-y-1">
                {active.map((s) => (
                  <li key={s.id}>
                    <span className="text-parchment">{s.member?.name}</span>
                    {s.mealOption ? ` (${s.mealOption.label})` : ""}
                    {s.member?.dietaryRestrictions && s.member.dietaryRestrictions.length > 0 && (
                      <span className="ml-2">
                        <DietaryBadges restrictions={s.member.dietaryRestrictions} />
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {open.length > 0 && (
                <div className="mt-3 text-sm">
                  <p className="font-medium text-gold-soft">{open.length} open spot(s)</p>
                  <ul className="text-muted list-disc list-inside">
                    {open.map((s) => (
                      <li key={s.id}>
                        released by {s.releasedBy?.name ?? "unknown"}
                        {s.mealOption ? ` (${s.mealOption.label})` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div>
        <h2 className="font-display tracking-wide text-gold text-xl mb-4">PAST MEALS &amp; REVIEWS</h2>
        <StaffReviewsPanel />
      </div>

      <div>
        <h2 className="font-display tracking-wide text-gold text-xl mb-4">MEMBERS</h2>
        <MembersPanel />
      </div>
    </div>
  );
}
