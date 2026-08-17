"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

/** Renders phone-number sign in and requests an OTP. */
export default function SignInPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("+233");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/v1/auth/otp/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phoneE164: phone }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not send code.");
      sessionStorage.setItem("stitchdesk:verify-phone", phone);
      router.push("/verify");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send code.");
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
      <h1 className="title">Sign in with your phone</h1>
      <p className="muted">We’ll send a one-time code. Standard SMS rates may apply.</p>
      <form className="card card--ledger stack" onSubmit={submit}>
        <label className="field">
          Phone number
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </label>
        {error ? <p role="alert">{error}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send code"}
        </Button>
      </form>
    </main>
  );
}
