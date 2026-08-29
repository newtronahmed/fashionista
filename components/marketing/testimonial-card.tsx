import type { Testimonial } from "@/lib/marketing/types";

type TestimonialCardProps = {
  testimonial: Testimonial;
};

/** Reusable quote card with emoji avatar and attribution. */
export function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <blockquote className="mkt-quote">
      <span aria-hidden style={{ fontSize: "1.6rem" }}>
        {testimonial.emoji}
      </span>
      <p>“{testimonial.quote}”</p>
      <footer>
        <strong>{testimonial.name}</strong>
        <br />
        {testimonial.business}, {testimonial.location}
      </footer>
    </blockquote>
  );
}
