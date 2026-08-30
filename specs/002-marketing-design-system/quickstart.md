# Quickstart: Marketing Site Validation

**Feature**: `002-marketing-design-system`  
**Date**: 2026-08-29

Use this after implementation (`/speckit-tasks` / coding). It is a **run book**, not the task list.

## Prerequisites

- Node 22+, repo dependencies installed (`npm install`)
- Dev server: `npm run dev`
- Optional: Playwright (`npm run test:e2e`) for viewport checks

No database, OTP provider, or S3 is required to **view** `/`. Sign-in CTAs still hit existing `/sign-in`.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000/`.

## Copy & structure audit (SC-003)

On `/`, confirm **exact** strings from [spec.md](./spec.md) / the product brief:

1. Navbar labels and Fashionista logo
2. Hero eyebrow, H1, subheading, both CTAs, three trust items
3. Eight feature titles + descriptions ([data-model.md](./data-model.md) icon map)
4. Four How it Works titles + descriptions
5. Radha testimonial plus ≥2 other cards
6. Four plan names and monthly INR amounts; Popular on Standard
7. Comparison rows (12) and trial footnote
8. Footer description, `support@fashionista.in`, `+91 99941 64140`

Fail if any block is Lorem Ipsum or a copyrighted screenshot.

## Interaction checks

| Step | Expected |
|------|----------|
| Scroll past hero | Navbar blur + soft shadow |
| Click Features / Solutions / Testimonials / Pricing | Smooth scroll to `#features`, `#how-it-works`, `#testimonials`, `#pricing` |
| Click Log in / Choose | `/sign-in` |
| See how it works | Scrolls to How it Works |
| Monthly ↔ Yearly | Prices animate; yearly = 10× monthly (e.g. Standard ₹9,990/year) |
| Width ~375px | Hamburger; drawer from right + overlay; grid stacks |
| `prefers-reduced-motion: reduce` | No hidden-until-animate content; carousel does not autoplay |
| `/track`, `/blog`, `/privacy`, `/terms` | 200, marketing chrome, not 404 |

## Visual quality

- Canvas reads warm off-white (`#FAF7F2`), primary terracotta, footer dark.
- Cards use large radius and soft shadow; hover lift on feature cards (desktop).
- Hero mock is a framed fake dashboard, not a photo of another product.

## Automated (when wired)

```bash
npm run typecheck
npm test
npm run test:e2e
```

Expect a Playwright (or equivalent) path that loads `/` at 375×812 and 1280×720 and asserts heading + pricing visible. Until those tests exist, complete the tables above manually.

## Related contracts

- Component and token rules: [contracts/marketing-ui.md](./contracts/marketing-ui.md)
- Content fields: [data-model.md](./data-model.md)
- Research decisions (fonts, yearly formula, app vs marketing tokens): [research.md](./research.md)
