import Link from "next/link";
import { Check, Clock } from "lucide-react";
import { MarketingButton } from "@/components/marketing/button";
import { MarketingReveal } from "@/components/marketing/reveal";
import { comingLater, hero, includedNow, site } from "@/lib/marketing/content";

/** Early-access section: live tools versus work that is not built yet. */
export function Pricing() {
  return (
    <section id="pricing" className="mkt-section">
      <div className="mkt-wrap">
        <MarketingReveal className="mkt-center">
          <p className="mkt-eyebrow">{site.pricingEyebrow}</p>
          <h2 className="mkt-h2">{site.pricingHeadline}</h2>
          <p className="mkt-lede">{site.pricingSubtext}</p>
        </MarketingReveal>

        <MarketingReveal>
          <article className="mkt-plan mkt-plan--popular mkt-plan--access">
            <span className="mkt-badge">Early access</span>
            <h3>Fashionista</h3>
            <p className="mkt-price">
              Free
              <small>for now</small>
            </p>
            <p className="meta">Phone sign-in. No card. No plan picker.</p>
            <MarketingButton asChild variant="primary">
              <Link href={hero.primaryCta.href}>{hero.primaryCta.label}</Link>
            </MarketingButton>
          </article>
        </MarketingReveal>

        <div className="mkt-access">
          <div className="mkt-access__col">
            <p className="mkt-compare-phone__lead">{site.includedLead}</p>
            <ul>
              {includedNow.map((row) => (
                <li key={row.id}>
                  <Check size={18} className="mkt-check" aria-hidden />
                  {row.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="mkt-access__col mkt-access__col--later">
            <p className="mkt-compare-phone__lead">{site.comingLaterLead}</p>
            <ul>
              {comingLater.map((row) => (
                <li key={row.id}>
                  <Clock size={18} aria-hidden />
                  {row.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mkt-footnote">{site.pricingFootnote}</p>
      </div>
    </section>
  );
}
