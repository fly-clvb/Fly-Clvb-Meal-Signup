import { DIETARY_RESTRICTION_OPTIONS } from "@/lib/dietary";

export default function DietaryCheckboxGroup({
  value,
  onChange,
}: {
  value: string[];
  onChange: (value: string[]) => void;
}) {
  function toggle(code: string) {
    onChange(value.includes(code) ? value.filter((v) => v !== code) : [...value, code]);
  }

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {DIETARY_RESTRICTION_OPTIONS.map((opt) => (
        <label key={opt.value} className="flex items-center gap-1.5 text-sm text-parchment/90">
          <input
            type="checkbox"
            checked={value.includes(opt.value)}
            onChange={() => toggle(opt.value)}
            className="accent-gold"
          />
          {opt.label}
        </label>
      ))}
    </div>
  );
}
