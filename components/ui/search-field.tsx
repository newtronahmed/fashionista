type SearchFieldProps = {
  id: string;
  name?: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
};

/** Labelled search input, sticky-capable via parent `.sticky-search`. */
export function SearchField({
  id,
  name = "query",
  label,
  defaultValue,
  placeholder,
}: SearchFieldProps) {
  return (
    <label className="field" htmlFor={id}>
      {label}
      <input
        id={id}
        name={name}
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        enterKeyHint="search"
      />
    </label>
  );
}
