import Link from "next/link";
import { Check, Play } from "lucide-react";
import { DashboardMock } from "@/components/marketing/dashboard-mock";
import { MarketingButton } from "@/components/marketing/button";
import { hero } from "@/lib/marketing/content";

/** Landing hero with exact conversion copy and a stylized dashboard mock. */
export function Hero() {
  return (
    <section id="hero" className="mkt-section mkt-section--hero">
      <div className="mkt-wrap mkt-hero">
        <div>
          <p className="mkt-pill">{hero.eyebrow}</p>
          <h1>{hero.headline}</h1>
          <p className="mkt-hero__sub">{hero.subheading}</p>
          <div className="mkt-hero__ctas">
            <MarketingButton asChild variant="primary">
              <Link href={hero.primaryCta.href} aria-label="Get started with Fashionista">
                {hero.primaryCta.label}
              </Link>
            </MarketingButton>
            <MarketingButton asChild variant="ghost">
              <Link href={hero.secondaryCta.href}>
                <Play size={16} aria-hidden />
                {hero.secondaryCta.label}
              </Link>
            </MarketingButton>
          </div>
          <ul className="mkt-trust">
            {hero.trustItems.map((item) => (
              <li key={item}>
                <Check size={16} className="mkt-check" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <DashboardMock />
      </div>
    </section>
  );
}
