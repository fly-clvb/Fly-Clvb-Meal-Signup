"use client";

import { useCallback, useEffect, useState } from "react";
import { useMember } from "@/components/MemberProvider";
import RequireMember from "@/components/RequireMember";
import MealCard from "@/components/MealCard";
import { MealDTO } from "@/lib/types";

function MealsList() {
  const { member } = useMember();
  const [meals, setMeals] = useState<MealDTO[] | null>(null);

  const loadMeals = useCallback(() => {
    fetch("/api/meals")
      .then((r) => r.json())
      .then((d) => setMeals(d.meals));
  }, []);

  useEffect(() => {
    loadMeals();
  }, [loadMeals]);

  if (!member) return null;

  return (
    <div className="space-y-4">
      <h1 className="font-display tracking-wide text-gold text-xl">THIS WEEK&apos;S MEALS</h1>
      {meals === null && <p className="text-muted text-sm">Loading…</p>}
      {meals?.length === 0 && (
        <p className="text-muted text-sm">
          No meals have been posted yet. Check back soon.
        </p>
      )}
      {meals?.map((meal) => (
        <MealCard key={meal.id} meal={meal} memberId={member.id} onChanged={loadMeals} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <RequireMember>
      <MealsList />
    </RequireMember>
  );
}
