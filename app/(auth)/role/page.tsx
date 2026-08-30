import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Renders immutable account role selection. */
export default function RolePage() {
  return (
    <main className="shell-auth stack enter">
      <p className="wordmark" style={{ fontSize: "clamp(1.75rem, 6vw, 2.25rem)" }}>
        Fashionista
      </p>
      <hr className="stitch-rule" aria-hidden />
      <h1 className="title">How will you use Fashionista?</h1>
      <p className="muted">Choose carefully. Role switching is not available yet.</p>
      <div className="stack">
        <section className="card card--ledger stack">
          <h2 className="subtitle">Designer</h2>
          <p>Manage customers, orders, production, and payments.</p>
          <Button asChild>
            <Link href="/onboarding?role=designer">Continue as designer</Link>
          </Button>
        </section>
        <section className="card card--ledger stack">
          <h2 className="subtitle">Customer</h2>
          <p>Follow designers and manage shared measurements.</p>
          <Button asChild variant="secondary">
            <Link href="/onboarding?role=customer">Continue as customer</Link>
          </Button>
        </section>
      </div>
    </main>
  );
}
