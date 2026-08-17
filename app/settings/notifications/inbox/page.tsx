"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ListRow } from "@/components/ui/list-row";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  category: string;
  readAt: string | null;
  createdAt: string;
};

/** In-app notification inbox list. */
export default function NotificationInboxPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);

  async function load() {
    const response = await fetch("/api/v1/notifications");
    const data = await response.json();
    setItems(data.items ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function markRead(id: string) {
    await fetch(`/api/v1/notifications/${id}/read`, { method: "POST" });
    await load();
  }

  async function markAll() {
    await fetch("/api/v1/notifications/read-all", { method: "POST" });
    await load();
  }

  return (
    <main className="shell stack">
      <header className="app-header">
        <h1 className="title">Notifications</h1>
        <Button variant="secondary" onClick={markAll}>
          Mark all read
        </Button>
      </header>
      {items.map((item) => (
        <div key={item.id} className="stack">
          <ListRow
            href={`#${item.id}`}
            title={item.title}
            subtitle={`${item.body} · ${item.category}`}
          />
          {!item.readAt ? (
            <Button variant="ghost" onClick={() => markRead(item.id)}>
              Mark read
            </Button>
          ) : null}
        </div>
      ))}
      {!items.length ? <p className="muted">No notifications yet.</p> : null}
    </main>
  );
}
