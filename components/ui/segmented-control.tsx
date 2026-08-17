import Link from "next/link";

type SegmentedControlProps = {
  value: string;
  options: { value: string; label: string; href: string }[];
};

/** Exclusive 2–4 option control for list and feed filters. */
export function SegmentedControl({ value, options }: SegmentedControlProps) {
  return (
    <div className="segmented" role="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Link
            key={option.value}
            href={option.href}
            role="tab"
            aria-selected={selected}
            className={`segmented__item pressable${selected ? " is-active" : ""}`}
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
