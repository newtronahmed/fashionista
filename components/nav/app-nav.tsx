"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, House, Plus, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

type AppNavProps = {
  profileName: string;
  alertsCount?: number;
};

function isActive(pathname: string, href: string) {
  if (href === "/feed") return pathname === "/feed" || pathname.startsWith("/feed/");
  if (href === "/explore") return pathname.startsWith("/explore");
  if (href === "/activity") return pathname.startsWith("/activity");
  if (href === "/me") return pathname === "/me" || pathname.startsWith("/u/");
  return pathname === href || pathname.startsWith(`${href}/`);
}

function TabIcon({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  return (
    <span className={`tabbar__icon${active ? " is-active" : ""}`} aria-hidden>
      {children}
    </span>
  );
}

/** Social-first tab bar: Home, Explore, +, Activity, Profile. */
export function AppNav({ profileName, alertsCount = 0 }: AppNavProps) {
  const pathname = usePathname() ?? "/";

  if (pathname.startsWith("/posts/new")) return null;

  const feedActive = isActive(pathname, "/feed");
  const exploreActive = isActive(pathname, "/explore");
  const activityActive = isActive(pathname, "/activity");
  const profileActive = isActive(pathname, "/me");

  return (
    <nav aria-label="Primary" className="tabbar">
      <Link
        href="/feed"
        className={`tabbar__item${feedActive ? " is-active" : ""}`}
        aria-current={feedActive ? "page" : undefined}
      >
        <TabIcon active={feedActive}>
          <House size={22} strokeWidth={feedActive ? 2.4 : 1.8} />
        </TabIcon>
        Home
      </Link>
      <Link
        href="/explore"
        className={`tabbar__item${exploreActive ? " is-active" : ""}`}
        aria-current={exploreActive ? "page" : undefined}
      >
        <TabIcon active={exploreActive}>
          <Search size={22} strokeWidth={exploreActive ? 2.4 : 1.8} />
        </TabIcon>
        Explore
      </Link>
      <Link
        href="/posts/new"
        className="tabbar__item tabbar__item--create"
        aria-label="New post"
      >
        <span className="tabbar__create-btn">
          <Plus size={20} strokeWidth={2.5} />
        </span>
      </Link>
      <Link
        href="/activity"
        className={`tabbar__item${activityActive ? " is-active" : ""}`}
        aria-current={activityActive ? "page" : undefined}
      >
        <TabIcon active={activityActive}>
          <Heart size={22} strokeWidth={activityActive ? 2.4 : 1.8} />
        </TabIcon>
        Activity
        {alertsCount > 0 ? (
          <span className="tabbar__badge">{alertsCount > 9 ? "9+" : alertsCount}</span>
        ) : null}
      </Link>
      <Link
        href="/me"
        className={`tabbar__item${profileActive ? " is-active" : ""}`}
        aria-current={profileActive ? "page" : undefined}
        aria-label="Profile"
      >
        <Avatar name={profileName} size={28} className="tabbar__avatar" />
        Profile
      </Link>
    </nav>
  );
}
