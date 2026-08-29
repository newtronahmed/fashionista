"use client";

import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { formatRelativeTime } from "@/lib/format/relative-time";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  category: string;
  readAt: string | null;
  createdAt: string;
};

type ActivityFilter = "all" | "social" | "studio" | "you";

const pills: { value: ActivityFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "social", label: "Social" },
  { value: "studio", label: "Studio" },
  { value: "you", label: "You" },
];

function matchesFilter(item: NotificationItem, filter: ActivityFilter): boolean {
  if (filter === "all") return true;
  if (filter === "you") return !item.readAt;
  if (filter === "social") return item.category === "social";
  return ["order_stage", "payment", "measurement", "reminder"].includes(item.category);
}

/** Activity inbox with category filters and social-style rows. */
export default function ActivityPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/notifications")
      .then((response) => response.json())
      .then((data: { items?: NotificationItem[] }) => {
        if (!cancelled) {
          setItems(data.items ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function reload() {
    const response = await fetch("/api/v1/notifications");
    const data = await response.json();
    setItems(data.items ?? []);
  }

  async function markRead(id: string) {
    await fetch(`/api/v1/notifications/${id}/read`, { method: "POST" });
    await reload();
  }

  async function markAll() {
    await fetch("/api/v1/notifications/read-all", { method: "POST" });
    await reload();
  }

  const filtered = useMemo(
    () => items.filter((item) => matchesFilter(item, filter)),
    [items, filter],
  );

  return (
    <main className="shell stack">
      <header className="app-header">
        <h1 className="title">Activity</h1>
        <button type="button" className="composer-share" onClick={markAll}>
          Mark all read
        </button>
      </header>

      <div className="activity-pills">
        {pills.map((pill) => (
          <button
            key={pill.value}
            type="button"
            className={`activity-pill${filter === pill.value ? " is-active" : ""}`}
            onClick={() => setFilter(pill.value)}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <h2 className="subtitle">Highlights</h2>

      {loading ? (
        <div className="skeleton" style={{ height: "4rem" }} />
      ) : filtered.length ? (
        filtered.map((item) => {
          const actor = item.body.split(" ")[0] ?? "Someone";
          return (
            <div
              key={item.id}
              className={`activity-row${!item.readAt ? " is-unread" : ""}`}
            >
              <Avatar name={actor} size={40} />
              <div className="activity-row__body">
                <p>
                  <strong>{item.title}</strong> {item.body}
                </p>
                <p className="activity-row__time">{formatRelativeTime(item.createdAt)}</p>
              </div>
              {!item.readAt ? (
                <button
                  type="button"
                  className="composer-share"
                  onClick={() => markRead(item.id)}
                  style={{ minHeight: "auto" }}
                >
                  Read
                </button>
              ) : null}
            </div>
          );
        })
      ) : (
        <section className="social-empty">
          <p className="muted">No activity yet.</p>
        </section>
      )}
    </main>
  );
}
