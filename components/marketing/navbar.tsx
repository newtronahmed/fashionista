"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type TouchEvent } from "react";
import { MarketingButton } from "@/components/marketing/button";
import { headerNav, site } from "@/lib/marketing/content";

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusableIn(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.hasAttribute("hidden") && el.getClientRects().length > 0,
  );
}

function hasDrawerHistory(): boolean {
  return Boolean(history.state && typeof history.state === "object" && "mktDrawer" in history.state);
}

/** Drop the extra history entry so in-drawer links do not bounce backward. */
function clearDrawerHistory(): void {
  if (hasDrawerHistory()) {
    history.replaceState(null, "");
  }
}

/** Sticky marketing navbar with desktop links and a focus-trapped mobile drawer. */
export function MarketingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const menuRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => {
    if (hasDrawerHistory()) {
      history.back();
      return;
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) {
      return;
    }
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    history.pushState({ mktDrawer: true }, "");

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const drawer = drawerRef.current;
      if (!drawer) {
        return;
      }
      const items = focusableIn(drawer);
      if (items.length === 0) {
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onPop = () => setOpen(false);

    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      document.body.style.overflow = previousOverflow;
      menuRef.current?.focus();
    };
  }, [open]);

  const onDrawerTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    swipeStart.current = event.touches[0]?.clientX ?? null;
  };

  const onDrawerTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    const end = event.changedTouches[0]?.clientX;
    swipeStart.current = null;
    if (start == null || end == null) {
      return;
    }
    if (end - start > 72) {
      closeMenu();
    }
  };

  const items = headerNav();

  return (
    <header className={`mkt-nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="mkt-wrap mkt-nav__inner">
        <Link href="/" className="mkt-logo">
          {site.wordmarkLead}
          <span>{site.wordmarkAccent}</span>
        </Link>
        <nav className="mkt-nav__links" aria-label="Primary">
          {items.map((item) => (
            <Link key={item.id} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mkt-nav__actions">
          <MarketingButton asChild variant="ghost">
            <Link href="/sign-in">Log in</Link>
          </MarketingButton>
          <MarketingButton asChild variant="primary">
            <Link href="/sign-in" aria-label="Get started with Fashionista">
              Get started
            </Link>
          </MarketingButton>
        </div>
        <button
          ref={menuRef}
          type="button"
          className="mkt-burger"
          aria-expanded={open}
          aria-controls={drawerId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => (open ? closeMenu() : setOpen(true))}
        >
          <Menu size={22} />
        </button>
      </div>

      {open ? (
        <button
          type="button"
          className="mkt-backdrop"
          aria-label="Close menu"
          onClick={closeMenu}
        />
      ) : null}

      <div
        ref={drawerRef}
        id={drawerId}
        className={`mkt-drawer ${open ? "is-open" : ""}`}
        role="dialog"
        aria-modal={open}
        aria-label="Menu"
        hidden={!open}
        onTouchStart={onDrawerTouchStart}
        onTouchEnd={onDrawerTouchEnd}
      >
        <div className="mkt-drawer__links">
          <button
            ref={closeRef}
            type="button"
            className="mkt-btn mkt-btn--ghost"
            aria-label="Close menu"
            onClick={closeMenu}
          >
            <X size={18} /> Close
          </button>
          {items.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => {
                clearDrawerHistory();
                setOpen(false);
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <div className="mkt-drawer__cta">
          <MarketingButton asChild variant="primary">
            <Link
              href="/sign-in"
              aria-label="Get started with Fashionista"
              onClick={() => {
                clearDrawerHistory();
                setOpen(false);
              }}
            >
              Get started
            </Link>
          </MarketingButton>
        </div>
      </div>
    </header>
  );
}
