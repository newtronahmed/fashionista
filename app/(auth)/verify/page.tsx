"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

const codeHint =
  process.env.NEXT_PUBLIC_OTP_DELIVERY === "log"
    ? "Check the server terminal for the six-digit code (mock provider)."
    : "Check your email for the six-digit code.";

type VerifyResult = {
  onboardingComplete?: boolean;
  user?: { role: "designer" | "customer" | null };
  error?: { message: string };
};

function phoneFromStorage(): string | null {
  return sessionStorage.getItem("fashionista:verify-phone");
}

/** Renders the six-digit OTP verification step, with a recovery-code fallback. */
export default function VerifyPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"otp" | "recovery">("otp");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function finish(result: VerifyResult) {
    if (!result.onboardingComplete) router.replace("/role");
    else router.replace("/feed");
  }

  async function submitOtp(event: FormEvent) {
    event.preventDefault();
    const phoneE164 = phoneFromStorage();
    if (!phoneE164) return router.replace("/sign-in");
    const email = sessionStorage.getItem("fashionista:verify-email") ?? undefined;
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
      const data = (await response.json()) as VerifyResult;
      if (!response.ok) throw new Error(data.error?.message ?? "Code verification failed.");
      await finish(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Code verification failed.");
    } finally {
      setPending(false);
    }
  }

  async function submitRecovery(event: FormEvent) {
    event.preventDefault();
    const phoneE164 = phoneFromStorage();
    if (!phoneE164) return router.replace("/sign-in");
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/v1/auth/recovery/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phoneE164, code }),
      });
      const data = (await response.json()) as VerifyResult;
      if (!response.ok) throw new Error(data.error?.message ?? "Recovery code rejected.");
      await finish(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Recovery code rejected.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="shell-auth stack enter">
      <p className="wordmark" style={{ fontSize: "clamp(1.75rem, 6vw, 2.25rem)" }}>
        Fashionista
      </p>
      <hr className="stitch-rule" aria-hidden />
      <h1 className="title">
        {mode === "otp" ? "Enter your code" : "Use a recovery code"}
      </h1>
      <p className="muted">
        {mode === "otp"
          ? codeHint
          : "Lost access to your email? Enter one of your one-time recovery codes (e.g. ABCD-EFGH-IJKL)."}
      </p>
      <form
        className="card card--ledger stack"
        onSubmit={mode === "otp" ? submitOtp : submitRecovery}
      >
        <label className="field">
          {mode === "otp" ? "Six-digit code" : "Recovery code"}
          <input
            inputMode={mode === "otp" ? "numeric" : "text"}
            autoComplete={mode === "otp" ? "one-time-code" : "off"}
            pattern={mode === "otp" ? "\\d{6}" : undefined}
            maxLength={mode === "otp" ? 6 : 16}
            required
            value={code}
            onChange={(event) =>
              setCode(
                mode === "otp"
                  ? event.target.value.replace(/\D/g, "")
                  : event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
              )
            }
          />
        </label>
        {error ? <p role="alert">{error}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Checking…" : "Verify"}
        </Button>
      </form>
      <button
        type="button"
        className="meta"
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          textDecoration: "underline",
        }}
        onClick={() => {
          setMode(mode === "otp" ? "recovery" : "otp");
          setCode("");
          setError("");
        }}
      >
        {mode === "otp"
          ? "Lost access? Use a recovery code instead"
          : "Back to the emailed code"}
      </button>
    </main>
  );
}
