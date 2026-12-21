"use client";

import { useState } from "react";
import StarRating from "@/components/StarRating";
import { ReviewDTO, WouldSeeAgain } from "@/lib/types";

const OPTIONS: { value: WouldSeeAgain; label: string }[] = [
  { value: "YES", label: "Yes" },
  { value: "INDIFFERENT", label: "Indifferent" },
  { value: "NO", label: "No" },
];

export default function ReviewForm({
  mealId,
  existingReview,
  onSaved,
}: {
  mealId: string;
  existingReview: ReviewDTO | null;
  onSaved: (review: ReviewDTO) => void;
}) {
  const [rating, setRating] = useState<number | null>(existingReview?.rating ?? null);
  const [wouldSeeAgain, setWouldSeeAgain] = useState<WouldSeeAgain | null>(
    existingReview?.wouldSeeAgain ?? null
  );
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === null) {
      setError("Select a star rating.");
      return;
    }
    if (!wouldSeeAgain) {
      setError("Let us know if you'd want to see this meal again.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await fetch(`/api/meals/${mealId}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, wouldSeeAgain, comment }),
    });
    const data = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    onSaved(data.review);
  }

  return (
    <form onSubmit={submit} className="space-y-3 pt-3 border-t border-ink-border">
      <div>
        <p className="text-xs tracking-wide text-muted mb-1">How would you rate this meal?</p>
        <StarRating value={rating} onChange={setRating} />
      </div>
      <div>
        <p className="text-xs tracking-wide text-muted mb-1">Would you want to see this meal again?</p>
        <div className="flex gap-2">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setWouldSeeAgain(opt.value)}
              className={`text-sm px-3 py-1.5 rounded border ${
                wouldSeeAgain === opt.value
                  ? "bg-gold text-ink border-gold font-medium"
                  : "border-ink-border text-parchment hover:border-gold-dim"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs tracking-wide text-muted mb-1">Any other comments?</p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          placeholder="Optional"
          className="w-full bg-ink border border-ink-border rounded px-3 py-2 text-sm text-parchment focus:outline-none focus:border-gold"
        />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="text-sm px-4 py-2 rounded bg-gold hover:bg-gold-soft text-ink font-medium disabled:opacity-50"
      >
        {submitting ? "Saving…" : existingReview ? "Update review" : "Submit review"}
      </button>
    </form>
  );
}
