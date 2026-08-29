"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MarketingReveal } from "@/components/marketing/reveal";
import { TestimonialCard } from "@/components/marketing/testimonial-card";
import { site, testimonials } from "@/lib/marketing/content";

/** Testimonial carousel with prev/next, pause, swipe, and a live region. */
export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipeStart = useRef<number | null>(null);
  const current = testimonials[index] ?? testimonials[0];

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((currentIndex) => (currentIndex + 1) % testimonials.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const go = (delta: number) => {
    setIndex((currentIndex) => (currentIndex + delta + testimonials.length) % testimonials.length);
  };

  if (!current) {
    return null;
  }

  return (
    <section id="testimonials" className="mkt-section">
      <div className="mkt-wrap">
        <MarketingReveal className="mkt-center">
          <p className="mkt-eyebrow">{site.testimonialsEyebrow}</p>
          <h2 className="mkt-h2">{site.testimonialsHeadline}</h2>
          <p className="mkt-lede">{site.testimonialsSubtext}</p>
          <p className="mkt-disclaimer">{site.testimonialsDisclaimer}</p>
        </MarketingReveal>
        <div
          className="mkt-carousel"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={(event) => {
            swipeStart.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = swipeStart.current;
            const end = event.changedTouches[0]?.clientX;
            swipeStart.current = null;
            if (start == null || end == null) {
              return;
            }
            const delta = end - start;
            if (delta > 48) {
              go(-1);
            } else if (delta < -48) {
              go(1);
            }
          }}
        >
          <div aria-live="polite" aria-atomic="true">
            <p className="mkt-carousel__status">
              Quote {index + 1} of {testimonials.length}
            </p>
            <TestimonialCard testimonial={current} />
          </div>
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
              aria-pressed={paused}
              aria-label={paused ? "Play testimonials" : "Pause testimonials"}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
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
