"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

/** Provides a loading boundary for URL-dependent onboarding content. */
export default function OnboardingPage() {
  return (
    <Suspense fallback={<main className="shell-auth">Loading profile setup…</main>}>
      <OnboardingContent />
    </Suspense>
  );
}

function OnboardingContent() {
  const router = useRouter();
  const params = useSearchParams();
  const role = params.get("role") === "customer" ? "customer" : "designer";
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/v1/auth/onboarding", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          role,
          displayName: form.get("displayName"),
          businessName: role === "designer" ? form.get("businessName") : null,
          location: form.get("location") || null,
          bio: form.get("bio") || null,
          measurementUnit: form.get("measurementUnit"),
        }),
      });
      const data = (await response.json()) as { error?: { message: string } };
      if (!response.ok) throw new Error(data.error?.message ?? "Could not save profile.");
      router.replace("/feed");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save profile.");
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
      <h1 className="title">Set up your {role} profile</h1>
      <form className="card card--ledger stack" onSubmit={submit}>
        <label className="field">
          Your name
          <input name="displayName" required minLength={2} autoComplete="name" />
        </label>
        {role === "designer" && (
          <label className="field">
            Business name
            <input name="businessName" required minLength={2} />
          </label>
        )}
        <label className="field">
          Location
          <input name="location" autoComplete="address-level2" />
        </label>
        <label className="field">
          Bio
          <textarea name="bio" maxLength={500} />
        </label>
        <label className="field">
          Measurement unit
          <select name="measurementUnit" defaultValue="cm">
            <option value="cm">Centimetres</option>
            <option value="in">Inches</option>
          </select>
        </label>
        {error && <p role="alert">{error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Finish setup"}
        </Button>
      </form>
    </main>
  );
}
