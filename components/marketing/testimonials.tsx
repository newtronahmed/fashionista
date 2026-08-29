"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { MarketingReveal } from "@/components/marketing/reveal";
import { TestimonialCard } from "@/components/marketing/testimonial-card";
import { site, testimonials } from "@/lib/marketing/content";

/** Testimonial carousel with prev/next and optional autoplay. */
export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % testimonials.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const go = (delta: number) => {
    setIndex((current) => (current + delta + testimonials.length) % testimonials.length);
  };

  return (
    <section id="testimonials" className="mkt-section">
      <div className="mkt-wrap">
        <MarketingReveal className="mkt-center">
          <p className="mkt-eyebrow">{site.testimonialsEyebrow}</p>
          <h2 className="mkt-h2">{site.testimonialsHeadline}</h2>
          <p className="mkt-lede">{site.testimonialsSubtext}</p>
        </MarketingReveal>
        <div
          className="mkt-carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <MarketingReveal>
            <TestimonialCard testimonial={testimonials[index]!} />
          </MarketingReveal>
          <div className="mkt-carousel__nav">
            <button
              type="button"
              className="mkt-btn mkt-btn--ghost"
              aria-label="Previous testimonial"
              onClick={() => go(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="mkt-btn mkt-btn--ghost"
              aria-label="Next testimonial"
              onClick={() => go(1)}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
