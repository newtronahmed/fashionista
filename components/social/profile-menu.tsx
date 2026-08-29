"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu, Ruler, Scissors, Settings, Users } from "lucide-react";
import { useState } from "react";

type ProfileMenuProps = {
  role: "designer" | "customer";
};

/** Slide-over menu for Studio and atelier links. */
export function ProfileMenu({ role }: ProfileMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await fetch("/api/v1/auth/logout", { method: "POST" });
    router.replace("/sign-in");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        className="post-social__action"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
      >
        <Menu size={22} strokeWidth={1.8} aria-hidden />
      </button>
      {open ? (
        <>
          <button
            type="button"
            className="profile-menu-backdrop"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <nav className="profile-menu" aria-label="Profile menu">
            <Link href="/home" className="profile-menu__link" onClick={() => setOpen(false)}>
              Studio
            </Link>
            {role === "designer" ? (
              <>
                <Link
                  href="/customers"
                  className="profile-menu__link"
                  onClick={() => setOpen(false)}
                >
                  <Users size={18} aria-hidden />
                  Customers
                </Link>
                <Link
                  href="/orders"
                  className="profile-menu__link"
                  onClick={() => setOpen(false)}
                >
                  <Scissors size={18} aria-hidden />
                  Orders
                </Link>
              </>
            ) : (
              <Link
                href="/measurements"
                className="profile-menu__link"
                onClick={() => setOpen(false)}
              >
                <Ruler size={18} aria-hidden />
                Measurements
              </Link>
            )}
            <Link
              href="/settings"
              className="profile-menu__link"
              onClick={() => setOpen(false)}
            >
              <Settings size={18} aria-hidden />
              Settings
            </Link>
            <button
              type="button"
              className="profile-menu__link"
              style={{ width: "100%" }}
              disabled={pending}
              onClick={logout}
            >
              <LogOut size={18} aria-hidden />
              {pending ? "Signing out…" : "Sign out"}
            </button>
          </nav>
        </>
      ) : null}
    </>
  );
}
