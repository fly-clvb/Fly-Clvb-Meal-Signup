export const DIETARY_RESTRICTION_LABELS: Record<string, string> = {
  VEGAN: "Vegan",
  VEGETARIAN: "Vegetarian",
  PESCATARIAN: "Pescatarian",
  GLUTEN_FREE: "Gluten-free",
  DAIRY_FREE: "Dairy-free",
  NUT_ALLERGY: "Nut allergy",
  OTHER: "Other",
};

export const DIETARY_RESTRICTION_OPTIONS = Object.entries(DIETARY_RESTRICTION_LABELS).map(
  ([value, label]) => ({ value, label })
);
