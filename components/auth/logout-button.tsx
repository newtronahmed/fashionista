"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Revokes the session and returns the user to sign-in. */
export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/v1/auth/logout", { method: "POST" });
      if (!response.ok && response.status !== 204) {
        throw new Error("Could not log out.");
      }
      router.replace("/sign-in");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not log out.");
      setPending(false);
    }
  }

  return (
    <div className="stack">
      <hr className="stitch-rule stitch-rule--muted" aria-hidden />
      <Button type="button" variant="danger" onClick={logout} disabled={pending} style={{ width: "100%" }}>
        {pending ? "Logging out…" : "Log out"}
      </Button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}
