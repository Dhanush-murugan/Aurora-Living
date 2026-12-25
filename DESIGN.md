# DESIGN.md — Aurora Living Design System

**Theme:** Luxury Minimalist — Modern Premium Living  
**Inspiration:** Apple (Minimalist UI & whitespace) · IKEA (Clear product presentation) · West Elm (Warm luxury interior aesthetics)

---

## 1. Color Palette

| Role | Token | Hex | Usage Guidelines |
| :--- | :--- | :--- | :--- |
| Primary Background | `--color-ivory` | `#F5F1E8` | Global page background, calm editorial canvas |
| Surface / Cards | `--color-surface` | `#FFFFFF` | Product cards, checkout panels, modals, inputs |
| Secondary | `--color-sand` | `#D8C7AE` | Subtle dividers, promo strips, secondary badges, hover fills |
| Accent | `--color-gold` | `#B89B62` | Hairline borders, active underlines, star icons, decorative accents |
| Primary Text & CTA | `--color-charcoal` | `#242424` | Headings, body copy, buttons, footer background |
| Muted Body Text | `--color-muted` | `#5F5A52` | Supporting copy, captions, labels (WCAG AA compliant on `#F5F1E8`) |

> **Accessibility Rule:** Never use `#B89B62` (Muted Gold) for small body text on Warm Ivory (`#F5F1E8`). Keep text in `#242424` or `#5F5A52` and reserve Muted Gold for borders, active states, ratings, and subtle accent marks.

---

## 2. Typography

- **Display / Editorial Serif:** `Cormorant Garamond` (weights 400, 500, 600) — used for hero headlines, section headers, collection names, and logo wordmark.
- **UI / Body Sans-Serif:** `DM Sans` (weights 300, 400, 500, 600) — used for body copy, pricing, buttons, navigation, specs, and Admin Dashboard clarity.
- **Scale:**
  - Hero Headline: `clamp(2.5rem, 5.5vw, 4.75rem)`, tracking `-0.01em`, leading `1.08`
  - Section Title: `clamp(1.75rem, 3vw, 2.5rem)`, leading `1.15`
  - Eyebrow Label: `11px`, uppercase, tracking `0.2em`
  - Body: `15px`, leading `1.65`
  - Micro / Price: `14px`, `tabular-nums`

---

## 3. Shape, Spacing & Motion

- **Radius:** Sharp editorial edges (`0px`–`2px`) for product photography, buttons, and cards; `9999px` only for color swatches & pill badges.
- **Borders:** Hairline `1px solid #E5DDD0` — minimal or no drop shadows.
- **Motion:** Calm, intentional transitions (`cubic-bezier(0.22, 1, 0.36, 1)`), subtle image hover scale (`1.03`), smooth cart & filter drawers, zero flashy bounce effects.
- **Mobile-First Grid:** 2 columns on mobile → 3 columns on tablet → 4 columns on desktop with generous gutters (`24px`–`32px`).
