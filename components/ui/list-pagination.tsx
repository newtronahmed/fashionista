import Link from "next/link";
import { Button } from "./button";

/** Prev/next pagination controls for list screens. */
export function ListPagination({
  page,
  pageSize,
  hasMore,
  basePath,
  params = {},
}: {
  page: number;
  pageSize: number;
  hasMore: boolean;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  const buildHref = (nextPage: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
    if (nextPage > 1) search.set("page", String(nextPage));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  return (
    <nav aria-label="Pagination" className="app-header">
      {page > 1 ? (
        <Button asChild variant="secondary">
          <Link href={buildHref(page - 1)}>Previous</Link>
        </Button>
      ) : (
        <span className="muted">Previous</span>
      )}
      <span className="meta">
        Page {page} · {pageSize} per page
      </span>
      {hasMore ? (
        <Button asChild variant="secondary">
          <Link href={buildHref(page + 1)}>Next</Link>
        </Button>
      ) : (
        <span className="muted">Next</span>
      )}
    </nav>
  );
}
