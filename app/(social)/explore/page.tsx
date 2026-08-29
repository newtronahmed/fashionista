import { ExploreView } from "@/components/social/explore-view";
import { requireSession } from "@/lib/auth/guards";
import { exploreContent, type ExploreFilter } from "@/lib/db/queries/social";

export const dynamic = "force-dynamic";

/** Search, hashtags, and photo grid discovery. */
export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const user = await requireSession();
  const params = await searchParams;
  const q = params.q ?? "";
  const filter = (params.filter ?? "all") as ExploreFilter;
  const data = await exploreContent(user.id, q, filter);

  return (
    <ExploreView
      q={q}
      filter={filter}
      people={data.people}
      grid={data.grid}
      hashtags={data.hashtags}
    />
  );
}
