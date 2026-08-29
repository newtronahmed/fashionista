"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { MarketingButton } from "@/components/marketing/button";
import { MarketingReveal } from "@/components/marketing/reveal";
import { capabilities, formatInr, plans, site, yearlyInr } from "@/lib/marketing/content";

type BillingPeriod = "monthly" | "yearly";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void): () => void {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/** Tracks prefers-reduced-motion as a live external store. */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}

/** Four-plan pricing with monthly/yearly toggle, Popular highlight, and comparison table. */
export function Pricing() {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const [animating, setAnimating] = useState(false);
  const reduceMotion = usePrefersReducedMotion();

  function selectPeriod(next: BillingPeriod) {
    if (next === period) return;
    setPeriod(next);
    if (!reduceMotion) {
      setAnimating(true);
      window.setTimeout(() => setAnimating(false), 280);
    }
  }

  return (
    <section id="pricing" className="mkt-section">
      <div className="mkt-wrap">
        <MarketingReveal className="mkt-center">
          <p className="mkt-eyebrow">{site.pricingEyebrow}</p>
          <h2 className="mkt-h2">{site.pricingHeadline}</h2>
          <p className="mkt-lede">{site.pricingSubtext}</p>
        </MarketingReveal>

        <div className="mkt-center">
          <div className="mkt-toggle" role="group" aria-label="Billing period">
            <button
              type="button"
              aria-pressed={period === "monthly"}
              onClick={() => selectPeriod("monthly")}
            >
              Monthly
            </button>
            <button
              type="button"
              aria-pressed={period === "yearly"}
              onClick={() => selectPeriod("yearly")}
            >
              Yearly
            </button>
          </div>
        </div>

        <MarketingReveal>
          <div className="mkt-plans">
            {plans.map((plan) => {
              const amount = period === "yearly" ? yearlyInr(plan.monthlyInr) : plan.monthlyInr;
              return (
                <article
                  key={plan.id}
                  className={`mkt-plan ${plan.popular ? "mkt-plan--popular" : ""}`}
                >
                  {plan.popular ? <span className="mkt-badge">Popular</span> : null}
                  <h3>{plan.name}</h3>
                  <p className={`mkt-price ${animating && !reduceMotion ? "is-animating" : ""}`}>
                    {formatInr(amount)}
                    <small>/{period === "yearly" ? "year" : "month"}</small>
                  </p>
                  {period === "yearly" ? (
                    <p className="meta">Billed annually · two months free</p>
                  ) : null}
                  <MarketingButton asChild variant={plan.popular ? "primary" : "outline"}>
                    <Link href={plan.ctaHref}>{plan.ctaLabel}</Link>
                  </MarketingButton>
                </article>
              );
            })}
          </div>
        </MarketingReveal>

        <div className="mkt-compare-phone">
          <p className="mkt-compare-phone__lead">{site.comparePhoneLead}</p>
          <ul>
            {capabilities.map((row) => (
              <li key={row.id}>
                <Check size={18} className="mkt-check" aria-hidden />
                {row.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="mkt-table-wrap">
          <table className="mkt-table">
            <caption className="sr-only">Plan feature comparison</caption>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {plans.map((plan) => (
                  <th key={plan.id} scope="col">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {capabilities.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.label}</th>
                  {plans.map((plan) => (
                    <td key={plan.id}>
                      {row.included[plan.id] ? (
                        <>
                          <Check size={18} className="mkt-check" aria-hidden />
                          <span className="sr-only">Included</span>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mkt-footnote">{site.pricingFootnote}</p>
      </div>
    </section>
  );
}
