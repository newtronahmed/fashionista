"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { FollowButton } from "@/components/social/follow-button";

type ExplorePerson = {
  id: string;
  role: "designer" | "customer" | null;
  displayName: string | null;
  businessName: string | null;
};

type ExplorePost = {
  id: string;
  photos?: Array<{ id: string; url: string | null }>;
};

type Hashtag = { tag: string; count: number };

type ExploreFilter = "all" | "designers" | "customers" | "hashtags";

const filters: { value: ExploreFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "designers", label: "Designers" },
  { value: "customers", label: "Customers" },
  { value: "hashtags", label: "Hashtags" },
];

type ExploreViewProps = {
  q: string;
  filter: ExploreFilter;
  people: ExplorePerson[];
  grid: ExplorePost[];
  hashtags: Hashtag[];
};

/** Client explore UI: search, chips, hashtag rail, grid. */
export function ExploreView({ q, filter, people, grid, hashtags }: ExploreViewProps) {
  const router = useRouter();
  const [query, setQuery] = useState(q);

  function applySearch() {
    const search = new URLSearchParams();
    if (query.trim()) search.set("q", query.trim());
    if (filter !== "all") search.set("filter", filter);
    router.push(`/explore?${search.toString()}`);
  }

  function setFilter(value: ExploreFilter) {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (value !== "all") search.set("filter", value);
    router.push(`/explore?${search.toString()}`);
  }

  return (
    <main className="shell stack">
      <h1 className="title">Explore</h1>

      <div className="explore-search">
        <Search size={18} strokeWidth={1.8} aria-hidden />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people or #hashtags"
          onKeyDown={(e) => e.key === "Enter" && applySearch()}
        />
      </div>

      <div className="explore-chips">
        {filters.map((chip) => (
          <button
            key={chip.value}
            type="button"
            className={`explore-chip${filter === chip.value ? " is-active" : ""}`}
            onClick={() => setFilter(chip.value)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {hashtags.length > 0 ? (
        <section className="stack">
          <h2 className="subtitle">Trending hashtags</h2>
          <div className="hashtag-rail">
            {hashtags.map((item) => (
              <Link
                key={item.tag}
                href={`/explore?q=${encodeURIComponent(item.tag)}&filter=hashtags`}
                className="hashtag-chip pressable"
              >
                <span className="hashtag-chip__hash">#</span>
                {item.tag}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {people.length > 0 ? (
        <section className="stack" style={{ gap: "0.5rem" }}>
          <h2 className="subtitle">People</h2>
          {people.map((person) => (
            <div key={person.id} className="explore-person">
              <Avatar
                name={person.displayName ?? person.businessName ?? "User"}
                size={40}
              />
              <div className="explore-person__body">
                <Link href={`/u/${person.id}`}>
                  <strong>{person.displayName ?? "Fashionista user"}</strong>
                </Link>
                {person.businessName ? (
                  <p className="meta">{person.businessName}</p>
                ) : null}
              </div>
              <FollowButton userId={person.id} initiallyFollowing={false} compact />
            </div>
          ))}
        </section>
      ) : null}

      <section className="stack" style={{ gap: "0.5rem" }}>
        <h2 className="subtitle">{grid.length ? "Photos" : "Explore"}</h2>
        {grid.length ? (
          <div className="explore-grid">
            {grid.map((post) => {
              const photo = post.photos?.find((p) => p.url);
              if (!photo?.url) return null;
              return (
                <Link key={post.id} href="/feed" className="explore-grid__cell pressable">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="" />
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="muted">No posts to explore yet.</p>
        )}
      </section>
    </main>
  );
}
