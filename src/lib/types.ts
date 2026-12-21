export type MealOptionDTO = {
  id: string;
  label: string;
};

export type SignupDTO = {
  id: string;
  status: "ACTIVE" | "OPEN";
  member: { id: string; name: string; dietaryRestrictions?: string[] } | null;
  releasedBy: { id: string; name: string } | null;
  mealOption: MealOptionDTO | null;
  createdAt: string;
};

export type MealDTO = {
  id: string;
  title: string;
  description: string | null;
  servedAt: string;
  signupDeadline: string;
  signups: SignupDTO[];
  options: MealOptionDTO[];
};

export type WouldSeeAgain = "YES" | "INDIFFERENT" | "NO";

export type ReviewDTO = {
  id: string;
  rating: number;
  wouldSeeAgain: WouldSeeAgain;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PastMealDTO = {
  id: string;
  title: string;
  description: string | null;
  servedAt: string;
  reviewCount: number;
  myReview: ReviewDTO | null;
};

export type ReviewWithMemberDTO = ReviewDTO & {
  member: { id: string; name: string };
};
