"use client";

import { useEffect, useState } from "react";
import { PastMealDTO, ReviewWithMemberDTO } from "@/lib/types";
import { formatMealTime } from "@/lib/time";

const SEE_AGAIN_LABEL: Record<string, string> = {
  YES: "Yes",
  INDIFFERENT: "Indifferent",
  NO: "No",
};

function ReviewDetails({ mealId }: { mealId: string }) {
  const [reviews, setReviews] = useState<ReviewWithMemberDTO[] | null>(null);

  useEffect(() => {
    fetch(`/api/meals/${mealId}/reviews`)
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews));
  }, [mealId]);

  if (reviews === null) return <p className="text-sm text-muted mt-2">Loading…</p>;
  if (reviews.length === 0) return <p className="text-sm text-muted mt-2">No reviews yet.</p>;

  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const yes = reviews.filter((r) => r.wouldSeeAgain === "YES").length;
  const indifferent = reviews.filter((r) => r.wouldSeeAgain === "INDIFFERENT").length;
  const no = reviews.filter((r) => r.wouldSeeAgain === "NO").length;

  return (
    <div className="mt-3 pt-3 border-t border-ink-border text-sm space-y-3">
      <p className="font-medium text-gold-soft">
        Average {avgRating.toFixed(1)}/5 · Yes {yes} · Indifferent {indifferent} · No {no}
      </p>
      <ul className="space-y-2">
        {reviews.map((r) => (
          <li key={r.id} className="text-parchment/90">
            <span className="font-medium text-parchment">{r.member.name}</span> —{" "}
            <span className="text-gold">{"★".repeat(r.rating)}</span>
            <span className="text-gold-dim">{"★".repeat(5 - r.rating)}</span>{" "}
            ({SEE_AGAIN_LABEL[r.wouldSeeAgain]})
            {r.comment && <p className="italic mt-0.5 text-muted">&ldquo;{r.comment}&rdquo;</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function StaffReviewsPanel() {
  const [meals, setMeals] = useState<PastMealDTO[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/meals/history")
      .then((r) => r.json())
      .then((d) => setMeals(d.meals));
  }, []);

  if (meals === null) return <p className="text-sm text-muted">Loading…</p>;
  if (meals.length === 0) return <p className="text-sm text-muted">No past meals yet.</p>;

  return (
    <div className="space-y-3">
      {meals.map((meal) => (
        <div key={meal.id} className="bg-ink-raised border border-ink-border rounded-lg p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display tracking-wide text-parchment">{meal.title}</h3>
              <p className="text-sm text-muted">{formatMealTime(meal.servedAt)}</p>
            </div>
            <button
              onClick={() => setOpen(open === meal.id ? null : meal.id)}
              className="text-sm text-gold hover:text-gold-soft hover:underline whitespace-nowrap"
            >
              {meal.reviewCount} review{meal.reviewCount === 1 ? "" : "s"}
            </button>
          </div>
          {open === meal.id && <ReviewDetails mealId={meal.id} />}
        </div>
      ))}
    </div>
  );
}
