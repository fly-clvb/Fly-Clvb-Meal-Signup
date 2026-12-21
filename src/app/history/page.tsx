"use client";

import { useEffect, useState } from "react";
import RequireMember from "@/components/RequireMember";
import PastMealCard from "@/components/PastMealCard";
import { PastMealDTO } from "@/lib/types";

function PastMealsList() {
  const [meals, setMeals] = useState<PastMealDTO[] | null>(null);

  useEffect(() => {
    fetch("/api/meals/history")
      .then((r) => r.json())
      .then((d) => setMeals(d.meals));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="font-display tracking-wide text-gold text-xl">RATE PAST MEALS</h1>
      {meals === null && <p className="text-muted text-sm">Loading…</p>}
      {meals?.length === 0 && (
        <p className="text-muted text-sm">No past meals yet.</p>
      )}
      {meals?.map((meal) => (
        <PastMealCard key={meal.id} meal={meal} />
      ))}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <RequireMember>
      <PastMealsList />
    </RequireMember>
  );
}
