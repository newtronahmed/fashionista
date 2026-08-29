"use client";

import { Button } from "@/components/ui/button";

/** Global error boundary with a recoverable retry. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error("Unhandled app error", error);
  return (
    <main className="shell stack">
      <h1 className="title">Something went wrong</h1>
      <p className="muted">
        This is unexpected. Please try again — if it keeps happening, contact support.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
