const USERNAME_RE = /^[a-zA-Z0-9._-]{3,30}$/;

export function isValidUsername(username: string): boolean {
  return USERNAME_RE.test(username);
}

// Intentionally simple: catches typos without rejecting valid-but-unusual addresses.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email) && email.length <= 254;
}

const WOULD_SEE_AGAIN_VALUES = ["YES", "INDIFFERENT", "NO"] as const;

export function isValidRating(rating: unknown): rating is number {
  return typeof rating === "number" && Number.isInteger(rating) && rating >= 0 && rating <= 5;
}

export function isValidWouldSeeAgain(
  value: unknown
): value is (typeof WOULD_SEE_AGAIN_VALUES)[number] {
  return typeof value === "string" && (WOULD_SEE_AGAIN_VALUES as readonly string[]).includes(value);
}

export const DIETARY_RESTRICTION_VALUES = [
  "VEGAN",
  "VEGETARIAN",
  "PESCATARIAN",
  "GLUTEN_FREE",
  "DAIRY_FREE",
  "NUT_ALLERGY",
  "OTHER",
] as const;

export function isValidDietaryRestrictionList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (v) => typeof v === "string" && (DIETARY_RESTRICTION_VALUES as readonly string[]).includes(v)
    )
  );
}
