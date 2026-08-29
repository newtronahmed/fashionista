"use client";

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

/** Social-first tab bar: Home, Explore, +, Activity, Profile. */
export function AppNav({ profileName, alertsCount = 0 }: AppNavProps) {
  const pathname = usePathname() ?? "/";

  if (pathname.startsWith("/posts/new")) return null;

  const profileActive = isActive(pathname, "/me");

  return (
    <nav aria-label="Primary" className="tabbar">
      <Link
        href="/feed"
        className={`tabbar__item${isActive(pathname, "/feed") ? " is-active" : ""}`}
        aria-current={isActive(pathname, "/feed") ? "page" : undefined}
      >
        <House size={24} strokeWidth={isActive(pathname, "/feed") ? 2.4 : 1.8} aria-hidden />
        Home
      </Link>
      <Link
        href="/explore"
        className={`tabbar__item${isActive(pathname, "/explore") ? " is-active" : ""}`}
        aria-current={isActive(pathname, "/explore") ? "page" : undefined}
      >
        <Search size={24} strokeWidth={isActive(pathname, "/explore") ? 2.4 : 1.8} aria-hidden />
        Explore
      </Link>
      <Link
        href="/posts/new"
        className="tabbar__item tabbar__item--create"
        aria-label="New post"
      >
        <span className="tabbar__create-btn">
          <Plus size={22} strokeWidth={2.5} aria-hidden />
        </span>
      </Link>
      <Link
        href="/activity"
        className={`tabbar__item${isActive(pathname, "/activity") ? " is-active" : ""}`}
        aria-current={isActive(pathname, "/activity") ? "page" : undefined}
      >
        <Heart
          size={24}
          strokeWidth={isActive(pathname, "/activity") ? 2.4 : 1.8}
          aria-hidden
        />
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
        <Avatar
          name={profileName}
          size={32}
          className={profileActive ? "tabbar__avatar" : "tabbar__avatar"}
        />
        Profile
      </Link>
    </nav>
  );
}
