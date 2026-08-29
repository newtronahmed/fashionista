import type { ReactNode } from "react";
import type { Viewport } from "next";
import { MarketingFooter } from "@/components/marketing/footer";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingStickyCta } from "@/components/marketing/sticky-cta";

export const viewport: Viewport = {
  themeColor: "#c2622d",
  viewportFit: "cover",
};

/** Public marketing chrome: scoped atelier tokens, skip link, nav, and footer. */
export default function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div data-theme="marketing" className="mkt-shell">
      <noscript>
        <style>{`.mkt-reveal{opacity:1;transform:none}`}</style>
      </noscript>
      <a className="mkt-skip" href="#main">
        Skip to content
      </a>
      <MarketingNavbar />
      <main id="main" className="mkt-main">
        {children}
      </main>
      <MarketingFooter />
      <MarketingStickyCta />
    </div>
  );
}
