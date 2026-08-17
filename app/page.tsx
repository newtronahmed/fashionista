import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Renders the public StitchDesk landing page — brand-first Stitch Ledger lockup. */
export default function LandingPage() {
  return (
    <main className="shell-landing grain">
      <div className="shell-landing__inner">
        <h1 className="wordmark enter">StitchDesk</h1>
        <hr className="stitch-rule enter enter-delay-1" aria-hidden />
        <p className="display enter enter-delay-1" style={{ fontSize: "clamp(1.35rem, 5vw, 1.85rem)" }}>
          Your work. Organised.
        </p>
        <p className="muted enter enter-delay-2" style={{ maxWidth: "28rem", fontSize: "1.05rem" }}>
          Keep customers, orders, production stages, and payments together—wherever the work
          takes you.
        </p>
        <div className="enter enter-delay-3">
          <Button asChild>
            <Link href="/sign-in">Get started</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
