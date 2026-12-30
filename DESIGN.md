# MyQuote Design System

A crisp, calm, light-mode editorial token system built around cool-neutral chalk surfaces, architectural mist-sage framing, hairline boundaries, and generous Devanagari readability. The live quote card is the focal point; all surrounding chrome stays quiet, flat, and unobtrusive.

Source of truth: [src/index.css](file:///home/antigravity/codyandersan/MyQuotes/src/index.css) (Tailwind CSS v4 + shadcn/ui `radix-nova` compatible tokens).

---

## 1. Color Tokens (Light Mode — Botanical Slate & Chalk)

| Token | Value | Role |
| --- | --- | --- |
| `--background` | `#f3f4f2` | Page canvas (crisp cool-neutral chalk) |
| `--surface` / `--card` / `--popover` | `#ffffff` | Pure white sheets, panels, and dialogs |
| `--stage` | `#e6e9e5` | Subtle architectural mist-sage mat behind the live quote preview card |
| `--secondary` / `--muted` / `--accent` | `#eceeeb` | Soft neutral stone-ash chips, hover states, inactive fills |
| `--foreground` | `#171a18` | Deep graphite ink across headings, labels, and body copy |
| `--muted-foreground` | `#505753` | Grounded slate-ash secondary labels, helper text, and export metadata |
| `--border` / `--input` | `#d5dad6` | Crisp `1px` cool hairline rules and structural dividers |
| `--border-strong` | `#7d8680` | High-visibility non-text UI boundaries (swatches, switches) |
| `--primary` | `#1f4f3f` | Deep botanical pine reserved strictly for active and primary controls |
| `--primary-hover` | `#173c30` | Pressed/hover botanical pine state |
| `--primary-foreground` | `#ffffff` | Text/icons placed on `--primary` |
| `--primary-subtle` | `#e4eeea` | Soft sage-tint active backing (e.g., selected chip surface) |
| `--ring` | `#1f4f3f` | High-contrast `:focus-visible` outline (`2px` solid, `2px` offset) |
| `--destructive` | `#9f2929` | Deep muted crimson for error text and destructive actions |
| `--destructive-foreground` | `#ffffff` | Text/icons on `--destructive` |
| `--destructive-subtle` | `#f9ecec` | Error feedback surface |
| `--success` | `#1f5c3a` | Save/share confirmation text and icon |
| `--success-subtle` | `#e5f2ea` | Success feedback surface |

**Guardrails:** No blue/indigo/purple/violet accents, no neon glows, no decorative `blur-3xl` shapes, and no heavy green background washes across large layout areas.

---

## 2. Verified Contrast Ratios (WCAG 2.1)

All text pairs exceed AA (`>= 4.5:1`), and non-text interactive boundaries/focus rings exceed `3:1`.

| Foreground on Background | Hex Pair | Ratio | Level |
| --- | --- | --- | --- |
| `--foreground` on `--card` | `#171a18` / `#ffffff` | `17.54:1` | AAA |
| `--foreground` on `--background` | `#171a18` / `#f3f4f2` | `15.90:1` | AAA |
| `--foreground` on `--secondary` | `#171a18` / `#eceeeb` | `15.03:1` | AAA |
| `--foreground` on `--stage` | `#171a18` / `#e6e9e5` | `14.32:1` | AAA |
| `--foreground` on `--primary-subtle` | `#171a18` / `#e4eeea` | `14.80:1` | AAA |
| `--muted-foreground` on `--card` | `#505753` / `#ffffff` | `7.42:1` | AAA |
| `--muted-foreground` on `--background` | `#505753` / `#f3f4f2` | `6.73:1` | AA |
| `--muted-foreground` on `--secondary` | `#505753` / `#eceeeb` | `6.36:1` | AA |
| `--muted-foreground` on `--stage` | `#505753` / `#e6e9e5` | `6.06:1` | AA |
| `--primary-foreground` on `--primary` | `#ffffff` / `#1f4f3f` | `9.34:1` | AAA |
| `--primary-foreground` on `--primary-hover` | `#ffffff` / `#173c30` | `12.17:1` | AAA |
| `--primary` on `--card` | `#1f4f3f` / `#ffffff` | `9.34:1` | AAA |
| `--primary` on `--background` | `#1f4f3f` / `#f3f4f2` | `8.47:1` | AAA |
| `--primary` on `--primary-subtle` | `#1f4f3f` / `#e4eeea` | `7.88:1` | AAA |
| `--primary` on `--secondary` | `#1f4f3f` / `#eceeeb` | `8.00:1` | AAA |
| `--destructive` on `--card` | `#9f2929` / `#ffffff` | `7.44:1` | AAA |
| `--destructive` on `--background` | `#9f2929` / `#f3f4f2` | `6.74:1` | AA |
| `--destructive` on `--destructive-subtle` | `#9f2929` / `#f9ecec` | `6.46:1` | AA |
| `--success` on `--card` | `#1f5c3a` / `#ffffff` | `7.92:1` | AAA |
| `--success` on `--background` | `#1f5c3a` / `#f3f4f2` | `7.18:1` | AAA |
| `--success` on `--success-subtle` | `#1f5c3a` / `#e5f2ea` | `6.88:1` | AA |
| `--ring` on `--card` (focus indicator) | `#1f4f3f` / `#ffffff` | `9.34:1` | UI Pass |
| `--ring` on `--background` (focus indicator) | `#1f4f3f` / `#f3f4f2` | `8.47:1` | UI Pass |
| `--border-strong` on `--card` (UI edge) | `#7d8680` / `#ffffff` | `3.75:1` | UI Pass |
| `--border-strong` on `--background` (UI edge) | `#7d8680` / `#f3f4f2` | `3.40:1` | UI Pass |
| `::selection` (`--foreground` on `--primary-subtle`) | `#171a18` / `#e4eeea` | `14.80:1` | AAA |

`--border` (`#d5dad6`, `1.42:1` on `--card`) is strictly decorative for hairlines and dividers; interactive outlines, active swatches, and focus states use `--border-strong` or `--ring`.

---

## 3. Typography

- **UI sans (`--font-sans`):** `'Plus Jakarta Sans', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif` — clean, calm legibility across English labels and mixed-script UI.
- **Input / Devanagari (`--font-devanagari`):** `'Noto Sans Devanagari', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif` — applied to `<input>` and `<textarea>` with `line-height: 1.68` and `letter-spacing: 0.005em` so upper and lower matras (`ी`, `ै`, `ु`, `ू`, `ँ`, `ं`) render without clipping.
- **Weights:** Limit UI chrome to `400` (body), `500` (controls/tabs), and `600` (titles/primary CTAs).
- **Numeric stability:** Apply `tabular-nums` (or `.tabular-nums-clean`) to slider percentages, badge counts, and export pixel dimensions (`1080 × 1080`, `1080 × 1350`).
- **Card display typefaces:** Six expressive Devanagari choices (`Noto Serif Devanagari`, `Noto Sans Devanagari`, `Tiro Devanagari Hindi`, `Kalam`, `Rozha One`, `Yatra One`) live solely inside the quote canvas and font picker samples.
- **Copy style:** Sentence case, plain active-voice verbs (`Share`, `Download`, `Copy text`, `Save draft`), zero all-caps eyebrows, zero decorative middle-dot strings, and zero appended arrows on buttons.

---

## 4. Spacing, Geometry & Surfaces

- **Base grid:** Strict `4px` base / `8px` vertical rhythm (`gap-2`, `gap-3`, `gap-4`, `p-4`, `p-6`).
- **Radii:**
  - Panels and sheets: `--radius` / `--radius-lg` (`12px` / `0.75rem`).
  - Inputs, buttons, thumbnails: `--radius-md` (`8px` / `0.5rem`).
  - Small tags/indicators: `--radius-sm` (`6px`) or `--radius-xs` (`4px`).
  - Outer preview stage frame: `--radius-xl` (`16px` / `1rem`).
  - Full pill (`9999px`): reserved strictly for circular color swatches, switches, and compact category pills.
- **Elevation:** Flat hierarchy using `1px` hairlines (`border-border`) and tonal separation (`--background` -> `--stage` -> `--card`). Only `.quote-canvas-frame` carries `--shadow-card` (`0 1px 2px rgba(23,26,24,0.05), 0 8px 24px -16px rgba(23,26,24,0.14)`). Avoid nested rounded card-inside-card boxes; separate control groups with whitespace and `Separator`.

---

## 5. Motion & Reduced Motion

- **Duration:** `--duration-fast` (`150ms`) for hover/press feedback; `--duration-normal` (`190ms`) for tab changes, sheet open/close, and state toggles.
- **Easing:** `--ease-calm: cubic-bezier(0.22, 1, 0.36, 1)`.
- **Explicit properties only:** Use `transition-colors`, `transition-transform`, `transition-opacity`, or `.transition-calm`. Never use `transition-all`.
- **No gratuitous entrances:** Keep initial content rendered at `opacity: 1`. Motion responds strictly to user actions.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` clamps animation and transition durations globally and disables smooth scrolling.

---

## 6. Button & Mobile Ergonomics

- **Tap targets:** Minimum `48px` height (`min-h-[48px]`) on control buttons, `56px` on primary 4-tab bar items, `54px` on primary Share/Download actions, and `40px × 40px` on circular swatches and category chips.
- **Safe areas:** Apply `.safe-top` and `.safe-bottom` (`env(safe-area-inset-bottom)`) on header and bottom-anchored navigation/bars for notched devices (`viewport-fit=cover`).
- **Focus visibility:** Global `:focus-visible` uses a `2px` solid `--ring` (`#1f4f3f`) with `2px` offset (`>= 8.47:1` contrast). Selected states always pair color with a clear non-color cue (checkmark icon, border rule, or `aria-selected`).
- **Horizontal pill strips:** Use `.no-scrollbar` for clean swipeable category chips without visual scrollbar noise.
- **Utility classes:**
  - `.paper-stage` — `#e6e9e5` preview backdrop with `1px` cool hairline border.
  - `.quote-canvas-frame` — subtle physical sheet lift solely for the quote preview card.
  - `.devanagari-input` — matra-safe Devanagari editor styling.
  - `.calm-scrollbar` — thin slate scrollbar for desktop overflow panels.
  - `.no-scrollbar` — hidden scrollbar for horizontal strips.
  - `.safe-top` / `.safe-bottom` — safe-area padding helpers.
  - `.tabular-nums-clean` — numeric alignment helper.
  - `.transition-calm` — explicit calm transition properties.
