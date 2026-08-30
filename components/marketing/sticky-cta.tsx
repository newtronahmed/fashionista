"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MarketingButton } from "@/components/marketing/button";
import { hero } from "@/lib/marketing/content";

/**
 * Phone-only thumb-zone login bar. Hidden at the top of the hero (CTA already
 * in view) and while the nav drawer is open.
 */
export function MarketingStickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.55);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`mkt-sticky-cta ${visible ? "is-visible" : ""}`} hidden={!visible}>
      <MarketingButton asChild variant="primary">
        <Link href={hero.primaryCta.href} aria-label="Get started with Fashionista">
          {hero.primaryCta.label}
        </Link>
      </MarketingButton>
    </div>
  );
}
