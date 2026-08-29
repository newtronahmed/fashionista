import Link from "next/link";

/** Friendly 404 page for unknown routes. */
export default function NotFound() {
  return (
    <main className="shell stack">
      <h1 className="title">Page not found</h1>
      <p className="muted">This page doesn&apos;t exist or has moved.</p>
      <Link href="/" className="meta" style={{ textDecoration: "underline" }}>
        Go home
      </Link>
    </main>
  );
}
