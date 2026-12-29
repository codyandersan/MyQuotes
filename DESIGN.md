# MyQuote Design System

A calm, luminous, light-mode editorial token system built around warm paper surfaces, crisp hairline boundaries, and generous Devanagari readability. The live quote card is the focal point; all surrounding chrome stays quiet, flat, and unobtrusive.

Source of truth: [src/index.css](file:///home/antigravity/codyandersan/MyQuotes/src/index.css) (Tailwind CSS v4 + shadcn/ui `radix-nova` compatible tokens).

---

## 1. Color Tokens (Light Mode)

| Token | Value | Role |
| --- | --- | --- |
| `--background` | `#f6f2eb` | Page canvas (warm paper) |
| `--surface` / `--card` / `--popover` | `#fffdf9` | Elevated ivory sheets, panels, and dialogs |
| `--stage` | `#ebe5da` | Subtle tonal mat behind the live quote preview card |
| `--secondary` / `--muted` / `--accent` | `#ede7dc` | Soft stone chips, hover states, inactive fills |
| `--foreground` | `#221f1c` | Primary ink across headings, labels, and body copy |
| `--muted-foreground` | `#5e574e` | Secondary labels, helper text, and export metadata |
| `--border` / `--input` | `#dfd7ca` | Decorative `1px` warm hairlines and structural rules |
| `--border-strong` | `#8d8272` | High-visibility non-text UI boundaries (swatches, switches) |
| `--primary` | `#9b4429` | Deep terracotta reserved strictly for active and primary controls |
| `--primary-hover` | `#843820` | Pressed/hover terracotta state |
| `--primary-foreground` | `#fffdf9` | Text/icons placed on `--primary` |
| `--primary-subtle` | `#f3e6e0` | Quiet active tint (e.g., selected chip backing) |
| `--ring` | `#9b4429` | High-contrast `:focus-visible` outline (`2px` solid, `2px` offset) |
| `--destructive` | `#a62c2b` | Error text and destructive action affordances |
| `--destructive-foreground` | `#fffdf9` | Text/icons on `--destructive` |
| `--destructive-subtle` | `#f9ecec` | Error feedback surface |
| `--success` | `#275d3f` | Save/share confirmation text and icon |
| `--success-subtle` | `#e8f2ec` | Success feedback surface |

**Guardrails:** No purple/indigo accents, no neon glows, no decorative `blur-3xl` shapes, and no terracotta background washes across large layout areas.

---

## 2. Verified Contrast Ratios (WCAG 2.1)

All text pairs exceed AA (`>= 4.5:1`), and non-text interactive boundaries/focus rings exceed `3:1`.

| Foreground on Background | Hex Pair | Ratio | Level |
| --- | --- | --- | --- |
| `--foreground` on `--card` | `#221f1c` / `#fffdf9` | `16.14:1` | AAA |
| `--foreground` on `--background` | `#221f1c` / `#f6f2eb` | `14.69:1` | AAA |
| `--foreground` on `--secondary` | `#221f1c` / `#ede7dc` | `13.32:1` | AAA |
| `--foreground` on `--stage` | `#221f1c` / `#ebe5da` | `13.08:1` | AAA |
| `--foreground` on `--primary-subtle` | `#221f1c` / `#f3e6e0` | `13.43:1` | AAA |
| `--muted-foreground` on `--card` | `#5e574e` / `#fffdf9` | `7.01:1` | AAA |
| `--muted-foreground` on `--background` | `#5e574e` / `#f6f2eb` | `6.38:1` | AA |
| `--muted-foreground` on `--secondary` | `#5e574e` / `#ede7dc` | `5.79:1` | AA |
| `--muted-foreground` on `--stage` | `#5e574e` / `#ebe5da` | `5.68:1` | AA |
| `--primary-foreground` on `--primary` | `#fffdf9` / `#9b4429` | `6.35:1` | AA |
| `--primary-foreground` on `--primary-hover` | `#fffdf9` / `#843820` | `8.05:1` | AAA |
| `--primary` on `--card` | `#9b4429` / `#fffdf9` | `6.35:1` | AA |
| `--primary` on `--background` | `#9b4429` / `#f6f2eb` | `5.79:1` | AA |
| `--primary` on `--primary-subtle` | `#9b4429` / `#f3e6e0` | `5.29:1` | AA |
| `--primary` on `--secondary` | `#9b4429` / `#ede7dc` | `5.25:1` | AA |
| `--destructive` on `--card` | `#a62c2b` / `#fffdf9` | `6.85:1` | AA |
| `--destructive` on `--background` | `#a62c2b` / `#f6f2eb` | `6.24:1` | AA |
| `--destructive` on `--destructive-subtle` | `#a62c2b` / `#f9ecec` | `6.05:1` | AA |
| `--success` on `--card` | `#275d3f` / `#fffdf9` | `7.59:1` | AAA |
| `--success` on `--background` | `#275d3f` / `#f6f2eb` | `6.91:1` | AA |
| `--success` on `--success-subtle` | `#275d3f` / `#e8f2ec` | `6.73:1` | AA |
| `--ring` on `--card` (focus indicator) | `#9b4429` / `#fffdf9` | `6.35:1` | UI Pass |
| `--ring` on `--background` (focus indicator) | `#9b4429` / `#f6f2eb` | `5.79:1` | UI Pass |
| `--border-strong` on `--card` (UI edge) | `#8d8272` / `#fffdf9` | `3.71:1` | UI Pass |
| `--border-strong` on `--background` (UI edge) | `#8d8272` / `#f6f2eb` | `3.38:1` | UI Pass |
| `::selection` (`--foreground` on `--primary-subtle`) | `#221f1c` / `#f3e6e0` | `13.43:1` | AAA |

`--border` (`#dfd7ca`, `1.41:1` on `--card`) is strictly decorative for hairlines and dividers; interactive outlines, active swatches, and focus states use `--border-strong` or `--ring`.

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
- **Elevation:** Flat hierarchy using `1px` hairlines (`border-border`) and tonal separation (`--background` -> `--stage` -> `--card`). Only `.quote-canvas-frame` carries `--shadow-card` (`0 1px 2px rgba(34,31,28,0.05), 0 8px 24px -16px rgba(34,31,28,0.14)`). Avoid nested rounded card-inside-card boxes; separate control groups with whitespace and `Separator`.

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
- **Focus visibility:** Global `:focus-visible` uses a `2px` solid `--ring` (`#9b4429`) with `2px` offset (`>= 5.79:1` contrast). Selected states always pair color with a clear non-color cue (checkmark icon, border rule, or `aria-selected`).
- **Horizontal pill strips:** Use `.no-scrollbar` for clean swipeable category chips without visual scrollbar noise.
- **Utility classes:**
  - `.paper-stage` — `#ebe5da` preview backdrop with `1px` warm border.
  - `.quote-canvas-frame` — subtle physical paper lift solely for the quote preview card.
  - `.devanagari-input` — matra-safe Devanagari editor styling.
  - `.calm-scrollbar` — thin warm scrollbar for desktop overflow panels.
  - `.no-scrollbar` — hidden scrollbar for horizontal strips.
  - `.safe-top` / `.safe-bottom` — safe-area padding helpers.
  - `.tabular-nums-clean` — numeric alignment helper.
  - `.transition-calm` — explicit calm transition properties.
