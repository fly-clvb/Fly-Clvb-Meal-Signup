"use client";

import { useState } from "react";
import ReviewForm from "@/components/ReviewForm";
import { PastMealDTO, ReviewDTO } from "@/lib/types";
import { formatMealTime } from "@/lib/time";

const SEE_AGAIN_LABEL: Record<string, string> = {
  YES: "Yes",
  INDIFFERENT: "Indifferent",
  NO: "No",
};

export default function PastMealCard({ meal: initialMeal }: { meal: PastMealDTO }) {
  const [meal, setMeal] = useState(initialMeal);
  const [editing, setEditing] = useState(!meal.myReview);

  function handleSaved(review: ReviewDTO) {
    setMeal((m) => ({ ...m, myReview: review }));
    setEditing(false);
  }

  return (
    <div className="bg-ink-raised border border-ink-border rounded-lg p-5">
      <h2 className="font-display tracking-wide text-parchment text-base">{meal.title}</h2>
      <p className="text-sm text-muted">{formatMealTime(meal.servedAt)}</p>
      {meal.description && (
        <p className="text-sm text-parchment/90 mt-2 whitespace-pre-wrap">{meal.description}</p>
      )}

      {meal.myReview && !editing ? (
        <div className="mt-4 pt-3 border-t border-ink-border text-sm">
          <p>
            <span className="text-gold">{"★".repeat(meal.myReview.rating)}</span>
            <span className="text-gold-dim">{"★".repeat(5 - meal.myReview.rating)}</span>{" "}
            <span className="text-muted">({meal.myReview.rating}/5)</span>
          </p>
          <p className="text-parchment/90 mt-1">
            See again: {SEE_AGAIN_LABEL[meal.myReview.wouldSeeAgain]}
          </p>
          {meal.myReview.comment && (
            <p className="text-parchment/90 mt-1 whitespace-pre-wrap">
              &ldquo;{meal.myReview.comment}&rdquo;
            </p>
          )}
          <button
            onClick={() => setEditing(true)}
            className="text-gold hover:text-gold-soft hover:underline text-sm mt-2"
          >
            Edit my review
          </button>
        </div>
      ) : (
        <ReviewForm mealId={meal.id} existingReview={meal.myReview} onSaved={handleSaved} />
      )}
    </div>
  );
}
