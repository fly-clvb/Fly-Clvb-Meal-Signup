import { DIETARY_RESTRICTION_LABELS } from "@/lib/dietary";

export default function DietaryBadges({ restrictions }: { restrictions: string[] }) {
  if (!restrictions || restrictions.length === 0) return null;

  return (
    <span className="inline-flex flex-wrap gap-1">
      {restrictions.map((r) => (
        <span
          key={r}
          className="text-[11px] leading-none px-1.5 py-1 rounded border border-gold-dim text-gold-soft whitespace-nowrap"
        >
          {DIETARY_RESTRICTION_LABELS[r] ?? r}
        </span>
      ))}
    </span>
  );
}
