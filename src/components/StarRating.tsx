"use client";

export default function StarRating({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(value === n ? 0 : n)}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            className="text-2xl leading-none"
          >
            <span className={value !== null && n <= value ? "text-gold" : "text-gold-dim"}>
              ★
            </span>
          </button>
        ))}
      </div>
      <span className="text-sm text-muted">
        {value === null ? "Select a rating" : `${value} / 5`}
      </span>
    </div>
  );
}
