"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { MarketingButton } from "@/components/marketing/button";
import { headerNav, site } from "@/lib/marketing/content";

/** Sticky marketing navbar with desktop links and a right-side mobile drawer. */
export function MarketingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const drawerId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const items = headerNav();

  return (
    <header className={`mkt-nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="mkt-wrap mkt-nav__inner">
        <Link href="/" className="mkt-logo">
          {site.brandName.slice(0, 6)}
          <span>{site.brandName.slice(6)}</span>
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
            <Link href="/sign-in">Log in</Link>
          </MarketingButton>
        </div>
        <button
          type="button"
          className="mkt-burger"
          aria-expanded={open}
          aria-controls={drawerId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(true)}
        >
          <Menu size={22} />
        </button>
      </div>

      {open ? (
        <button
          type="button"
          className="mkt-backdrop"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div
        id={drawerId}
        className={`mkt-drawer ${open ? "is-open" : ""}`}
        role="dialog"
        aria-modal={open}
        aria-label="Menu"
        hidden={!open}
      >
        <button
          ref={closeRef}
          type="button"
          className="mkt-btn mkt-btn--ghost"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        >
          <X size={18} /> Close
        </button>
        {items.map((item) => (
          <Link key={item.id} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </Link>
        ))}
        <MarketingButton asChild variant="ghost">
          <Link href="/sign-in" onClick={() => setOpen(false)}>
            Log in
          </Link>
        </MarketingButton>
        <MarketingButton asChild variant="primary">
          <Link href="/sign-in" onClick={() => setOpen(false)}>
            Log in
          </Link>
        </MarketingButton>
      </div>
    </header>
  );
}
