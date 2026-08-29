"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * One-time recovery codes: lets users back up access when the phone (and its
 * email OTP channel) is lost. Plaintext codes are shown exactly once on
 * generation; only hashes are stored server-side.
 */
export function RecoveryCodes() {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/auth/recovery/codes")
      .then((response) => response.json())
      .then((data: { remaining?: number }) => {
        if (!cancelled) setRemaining(data.remaining ?? 0);
      })
      .catch(() => {
        if (!cancelled) setRemaining(0);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function generate() {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/auth/recovery/codes", { method: "POST" });
      const data = (await response.json()) as {
        codes?: string[];
        error?: { message: string };
      };
      if (!response.ok || !data.codes) {
        throw new Error(data.error?.message ?? "Could not generate codes.");
      }
      setCodes(data.codes);
      setRemaining(data.codes.length);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not generate codes.");
    } finally {
      setPending(false);
    }
  }

  function dismiss() {
    setCodes(null);
  }

  return (
    <section className="card stack">
      <div className="app-header">
        <h2 className="subtitle">Recovery codes</h2>
        {remaining !== null ? <span className="meta">{remaining} remaining</span> : null}
      </div>
      <p className="muted">
        If you lose your phone, one-time codes are the backup way to sign in. Each code
        works once. Store them somewhere safe.
      </p>
      {codes ? (
        <div className="stack">
          <ol className="card card--ledger stack" style={{ margin: 0 }}>
            {codes.map((code) => (
              <li key={code} className="meta" style={{ fontVariantNumeric: "tabular-nums" }}>
                {code}
              </li>
            ))}
          </ol>
          <p role="alert" style={{ color: "var(--danger, #b3261e)" }}>
            Save these now — they are shown only once. Generating again invalidates them.
          </p>
          <Button variant="secondary" onClick={dismiss}>
            I saved them
          </Button>
        </div>
      ) : (
        <Button variant="secondary" onClick={generate} disabled={pending}>
          {pending ? "Generating…" : "Generate new codes"}
        </Button>
      )}
      {message ? <p className="muted">{message}</p> : null}
    </section>
  );
}
