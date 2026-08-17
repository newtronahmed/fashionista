"use client";

import { useRouter, useSearchParams } from "next/navigation";

type TagFilterProps = { tags: string[] };

/** Filters the customer list by one tag in the URL. */
export function TagFilter({ tags }: TagFilterProps) {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <label className="field">
      Filter by tag
      <select
        value={params.get("tag") ?? ""}
        onChange={(event) => {
          const next = new URLSearchParams(params);
          if (event.target.value) next.set("tag", event.target.value);
          else next.delete("tag");
          router.push(`/customers?${next}`);
        }}
      >
        <option value="">All tags</option>
        {tags.map((tag) => (
          <option key={tag}>{tag}</option>
        ))}
      </select>
    </label>
  );
}
