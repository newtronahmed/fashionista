import { MarketingReveal } from "@/components/marketing/reveal";
import { howItWorks, site } from "@/lib/marketing/content";

/** Four-step numbered process with a desktop connector. */
export function HowItWorks() {
  return (
    <section id="how-it-works" className="mkt-section">
      <div className="mkt-wrap">
        <MarketingReveal className="mkt-center">
          <p className="mkt-eyebrow">{site.howEyebrow}</p>
          <h2 className="mkt-h2">{site.howHeadline}</h2>
          <p className="mkt-lede">{site.howSubtext}</p>
        </MarketingReveal>
        <MarketingReveal>
          <ol className="mkt-steps">
            {howItWorks.map((step) => (
              <li key={step.index} className="mkt-step">
                <div className="mkt-step__n">{step.index}</div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </MarketingReveal>
      </div>
    </section>
  );
}
