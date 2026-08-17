"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

/** Business/profile and unit preference settings form. */
export default function BusinessSettingsPage() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    displayName: "",
    businessName: "",
    bio: "",
    location: "",
    measurementUnit: "cm",
    currencyCode: "GHS",
    profilePublic: true,
  });

  useEffect(() => {
    void fetch("/api/v1/settings")
      .then((response) => response.json())
      .then((data) => {
        setForm({
          displayName: data.account?.displayName ?? "",
          businessName: data.account?.businessName ?? "",
          bio: data.account?.bio ?? "",
          location: data.account?.location ?? "",
          measurementUnit: data.account?.measurementUnit ?? "cm",
          currencyCode: data.account?.currencyCode ?? "GHS",
          profilePublic: data.preferences?.profilePublic ?? true,
        });
      })
      .catch(() => setError("Could not load settings."));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const response = await fetch("/api/v1/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error?.message ?? "Could not save settings.");
      return;
    }
    setMessage("Settings saved.");
  }

  return (
    <main className="shell stack">
      <h1 className="title">Business & profile</h1>
      <form className="card stack" onSubmit={submit}>
        <label className="field">
          Display name
          <input
            value={form.displayName}
            onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            required
          />
        </label>
        <label className="field">
          Business name
          <input
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
          />
        </label>
        <label className="field">
          Bio
          <textarea
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </label>
        <label className="field">
          Location
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </label>
        <label className="field">
          Measurement unit
          <select
            value={form.measurementUnit}
            onChange={(e) =>
              setForm({ ...form, measurementUnit: e.target.value as "cm" | "in" })
            }
          >
            <option value="cm">Centimetres</option>
            <option value="in">Inches</option>
          </select>
        </label>
        <label className="field">
          <span>
            <input
              type="checkbox"
              checked={form.profilePublic}
              onChange={(e) => setForm({ ...form, profilePublic: e.target.checked })}
            />{" "}
            Public profile
          </span>
        </label>
        {error && <p role="alert">{error}</p>}
        {message && <p className="muted">{message}</p>}
        <Button type="submit">Save</Button>
      </form>
    </main>
  );
}
