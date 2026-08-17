"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, House, LayoutGrid, Menu, Ruler, Scissors, Settings, Users } from "lucide-react";

const designerItems = [
  { label: "Home", href: "/home", icon: House },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Orders", href: "/orders", icon: Scissors },
  { label: "Feed", href: "/feed", icon: LayoutGrid },
  { label: "More", href: "/settings", icon: Menu },
] as const;

const customerItems = [
  { label: "Home", href: "/home", icon: House },
  { label: "Measures", href: "/measurements", icon: Ruler },
  { label: "Feed", href: "/feed", icon: LayoutGrid },
  { label: "Alerts", href: "/settings/notifications/inbox", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/home") return pathname === "/home";
  if (href === "/settings") {
    return (
      pathname === "/settings" ||
      (pathname.startsWith("/settings/") && !pathname.startsWith("/settings/notifications"))
    );
  }
  if (href === "/settings/notifications/inbox") {
    return pathname.startsWith("/settings/notifications");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

type AppNavProps = {
  role: "designer" | "customer";
  alertsCount?: number;
};

/** Role-aware primary tab bar with icons, labels, and active state. */
export function AppNav({ role, alertsCount = 0 }: AppNavProps) {
  const pathname = usePathname() ?? "/";
  const items = role === "designer" ? designerItems : customerItems;

  return (
    <nav aria-label="Primary" className="tabbar">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        const showBadge = item.label === "Alerts" && alertsCount > 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`tabbar__item${active ? " is-active" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={24} strokeWidth={active ? 2.4 : 1.8} aria-hidden />
            {item.label}
            {showBadge ? (
              <span className="tabbar__badge">{alertsCount > 9 ? "9+" : alertsCount}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
