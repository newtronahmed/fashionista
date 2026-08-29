import {
  BarChart3,
  Boxes,
  CreditCard,
  Image as ImageIcon,
  Package,
  Receipt,
  Ruler,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { MarketingReveal } from "@/components/marketing/reveal";
import { features, site } from "@/lib/marketing/content";
import type { FeatureIconName } from "@/lib/marketing/types";

const icons: Record<FeatureIconName, LucideIcon> = {
  Ruler,
  Package,
  Receipt,
  CreditCard,
  Boxes,
  ShoppingBag,
  BarChart3,
  Image: ImageIcon,
};

/** Eight-feature grid with Lucide icons and hover lift. */
export function Features() {
  return (
    <section id="features" className="mkt-section">
      <div className="mkt-wrap">
        <MarketingReveal className="mkt-center">
          <p className="mkt-eyebrow">{site.featuresEyebrow}</p>
          <h2 className="mkt-h2">{site.featuresHeadline}</h2>
          <p className="mkt-lede">{site.featuresSubtext}</p>
        </MarketingReveal>
        <MarketingReveal>
          <div className="mkt-feature-grid">
            {features.map((feature) => {
              const Icon = icons[feature.icon];
              return (
                <article key={feature.id} className="mkt-feature">
                  <div className="mkt-icon">
                    <Icon size={20} aria-hidden />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              );
            })}
          </div>
        </MarketingReveal>
      </div>
    </section>
  );
}
