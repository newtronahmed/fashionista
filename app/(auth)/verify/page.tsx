"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

const codeHint =
  process.env.NEXT_PUBLIC_OTP_DELIVERY === "log"
    ? "Check the server terminal for the six-digit code (mock provider)."
    : "Check your email for the six-digit code.";

/** Renders the six-digit OTP verification step. */
export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const phoneE164 = sessionStorage.getItem("stitchdesk:verify-phone");
    if (!phoneE164) return router.replace("/sign-in");
    const email = sessionStorage.getItem("stitchdesk:verify-email") ?? undefined;
    setPending(true);
    setError("");
    try {
      const body: { phoneE164: string; code: string; email?: string } = {
        phoneE164,
        code,
      };
      if (email) body.email = email;

      const response = await fetch("/api/v1/auth/otp/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as {
        onboardingComplete?: boolean;
        user?: { role: "designer" | "customer" | null };
        error?: { message: string };
      };
      if (!response.ok) throw new Error(data.error?.message ?? "Code verification failed.");
      if (!data.onboardingComplete) router.replace("/role");
      else router.replace("/home");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Code verification failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="shell-auth stack enter">
      <p className="wordmark" style={{ fontSize: "clamp(1.75rem, 6vw, 2.25rem)" }}>
        StitchDesk
      </p>
      <hr className="stitch-rule" aria-hidden />
      <h1 className="title">Enter your code</h1>
      <p className="muted">{codeHint}</p>
      <form className="card card--ledger stack" onSubmit={submit}>
        <label className="field">
          Six-digit code
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
          />
        </label>
        {error ? <p role="alert">{error}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Checking…" : "Verify"}
        </Button>
      </form>
    </main>
  );
}
