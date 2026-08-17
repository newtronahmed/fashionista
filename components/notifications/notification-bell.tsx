"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";

/** Compact unread notification indicator for app chrome. */
export function NotificationBell() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    void fetch("/api/v1/notifications")
      .then((response) => response.json())
      .then((data: { items?: Array<{ readAt: string | null }> }) => {
        setCount((data.items ?? []).filter((item) => !item.readAt).length);
      })
      .catch(() => undefined);
  }, []);

  return (
    <Link
      href="/settings/notifications/inbox"
      className="icon-btn pressable"
      aria-label={`Notifications, ${count} unread`}
    >
      <Bell size={20} aria-hidden />
      {count ? <span className="tabbar__badge">{count > 9 ? "9+" : count}</span> : null}
    </Link>
  );
}
