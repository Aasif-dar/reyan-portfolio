# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Reyan Portfolio
**Generated:** 2026-12-09 23:25:55
**Category:** Short Video Editor

---

## 0. Reference Overrides (these win over everything below)

The site must match the reel `reference/refrenceporfolio.mp4` exactly. `reference/SPEC.md` is the source of truth for **color, type, style, layout and motion**. Where this file's generated sections disagree with it, SPEC.md wins. The generated sections below are kept as the generator's record, and they still govern **spacing, contrast, focus, hover/active states, reduced motion, breakpoints and the pre-delivery checklist**.

> Note: this generator version has no `--tokens css` flag. The final tokens are hand-written in `src/app/globals.css` (`@theme`, `@theme inline`, `:root`) and mapped to Tailwind there. That file is the canonical token source.

### 0.1 Color (sampled from the reel. Replaces the pink/blue palette)

| Role | Value | Token in globals.css |
|------|-------|----------------------|
| Background (page) | `#000202` base, radial lift to `#132320` near the bottom-left | `--background`, `--gradient-page` |
| Stage disc | `#000` interior, rim `#212b2a` | `--color-ref-disc`, `--color-ref-disc-rim`, `--gradient-disc` |
| Foreground | `#FFFFFF` | `--foreground` |
| Primary / accent / ring (handle green) | `#14D997` | `--primary`, `--color-mint`, `--ring` |
| On primary | `#000202` | `--primary-foreground` |
| Muted surface | `#081212` | `--muted` |
| Muted foreground | `#A7B3B0` (≈9.7:1 on bg) | `--muted-foreground` |
| Border | `rgba(255,255,255,0.08)` | `--border` |
| Destructive | `#F87171` (legible on near-black) | `--destructive` |
| Hero headline gradient | `#26FFC1 5% → #20D498 28% → #189C71 50% → #126449 70% → #0C3729 88% → #081E17` | `--gradient-hero` |
| Name / role gradient | `#1FFFC6 → #1AE4A1 45% → #12A171` | `--gradient-hero-sm` |
| Section-title sheen | base `#15CB8E`, mid `#29E8A8`, shine `#4CFFC4` | `--gradient-title` |
| CTA ring | `#16D897` band, `#FFF` fill | `--color-cta-ring` |
| Design-card border / glow | `#4887E6` / `#0B1E3A` | `--color-card-border`, `--color-card-glow` |

No pink, magenta or timeline blue anywhere except the sampled card border.

### 0.2 Typography (replaces Orbitron + JetBrains Mono)

- **Display:** Anton 400, rendered at `scaleX(0.63)` (utility `display-squeeze`), uppercase, line-height 1, cap-trimmed. The reel's face is about 35% narrower than any Google condensed face, and Anton squeezed gives the closest stroke weight and letterforms.
- **Body / UI:** Inter Tight, tracking `-0.05em` for reel copy (`tracking-reel`). UI text (nav, forms, footer) keeps default tracking and is at least 16px.
- Loaded with `next/font/google` (`display: swap`). No CSS `@import` of Google Fonts.
- Stage text sizes are `cqh` units (% of the 16:9 frame height) from SPEC.md, as `--fs-*` tokens.

### 0.3 Style and layout (replaces "Dark Mode (OLED)" glow effects and the Hero-Centric pattern)

- Each scene is a `stage-section` (≥100svh, page gradient) holding a 16:9 `stage` container (`container: stage / size`). Elements are placed by the % positions in SPEC.md.
- Section order follows the reel: Hero (PORTFOLIO) → Designs (carousel) → Reels Edits → Commercial Editing → CTA (READY TO).
- Headline paint: gradient fill via `background-clip: text`, halftone dot screen (hero), a thin bevel stroke, and the sheen sweep on titles. No `text-shadow` glow.
- Reels videos have square corners and no border. Only the design carousel cards carry the blue border and glow.
- No sticky nav CTA. The navbar tab is hidden over the hero and appears after it, so the hero frame stays exactly as in the reel.

### 0.4 Motion (from SPEC.md timeline)

| Token | Curve | Use |
|-------|-------|-----|
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances, nav tab |
| `--ease-out-cubic` | `cubic-bezier(0.33, 1, 0.68, 1)` | Reveals |
| `--ease-in-out-quart` | `cubic-bezier(0.76, 0, 0.24, 1)` | Scene pushes, sheen sweep |
| `--ease-out-back` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | CTA ring pop |

UI micro-interactions keep the skill's 150–300ms (`--dur-hover` 200ms, `--dur-state` 250ms). Under `prefers-reduced-motion`, scenes render in their final (parked) state, Lenis smoothing is off, the carousel does not auto-rotate, and transitions are near-instant.

### 0.5 Kept from the generator and the skill

- Spacing scale `--space-xs…3xl` (4 / 8 / 16 / 24 / 32 / 48 / 64px) for UI chrome (nav, footer, forms, modal).
- Visible focus ring: 2px `--ring` outline, 3px offset. Touch targets ≥44px. `cursor-pointer` on all clickables.
- z-index scale: content 10, nav 40, overlay 50, modal 100, skip link 1000.
- Breakpoints: 375 / 768 / 1024 / 1440 (`xs`, `md`, `lg`, `xl`).
- Auto-rotating carousel: pause/play control, stops on focus, hover and reduced motion.
- Video: click to play in a modal with native controls, paused when off-screen or closed.
- The full Pre-Delivery Checklist at the end of this file. Ignore its "Light mode" line: the site is dark only.

---

## Global Rules

### Color Palette

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary | `#EC4899` | `--color-primary` |
| On Primary | `#000000` | `--color-on-primary` |
| Secondary | `#DB2777` | `--color-secondary` |
| On Secondary | `#FFFFFF` | `--color-on-secondary` |
| Accent/CTA | `#2563EB` | `--color-accent` |
| On Accent/CTA | `#FFFFFF` | `--color-on-accent` |
| Background | `#0F172A` | `--color-background` |
| Foreground | `#FFFFFF` | `--color-foreground` |
| Card | `#192134` | `--color-card` |
| Card Foreground | `#FFFFFF` | `--color-card-foreground` |
| Muted | `#201A32` | `--color-muted` |
| Muted Foreground | `#94A3B8` | `--color-muted-foreground` |
| Border | `rgba(255,255,255,0.08)` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| On Destructive | `#FFFFFF` | `--color-on-destructive` |
| Ring | `#EC4899` | `--color-ring` |

**Color Notes:** Video pink on dark + timeline blue

### Typography

- **Heading Font:** Orbitron
- **Body Font:** JetBrains Mono
- **Mood:** cyberpunk, neon, glitch, hud, sci-fi, dark, matrix green, magenta, chamfered, tactical
- **Google Fonts:** [Orbitron + JetBrains Mono](https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Orbitron:wght@700;900&display=swap)

**CSS Import:**
```css
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Orbitron:wght@700;900&display=swap');
```

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.1)` | Cards, buttons |
| `--shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | Modals, dropdowns |
| `--shadow-xl` | `0 20px 25px rgba(0,0,0,0.15)` | Hero images, featured cards |

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #2563EB;
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #EC4899;
  border: 2px solid #EC4899;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #0F172A;
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 200ms ease;
  cursor: pointer;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #EC4899;
  outline: none;
  box-shadow: 0 0 0 3px #EC489920;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Dark Mode (OLED)

**Keywords:** Dark theme, low light, high contrast, deep black, midnight blue, eye-friendly, OLED, night mode, power efficient

**Best For:** Night-mode apps, coding platforms, entertainment, eye-strain prevention, OLED devices, low-light

**Key Effects:** Minimal glow (text-shadow: 0 0 10px), dark-to-light transitions, low white emission, high readability, visible focus

### Page Pattern

**Pattern Name:** Hero-Centric Design

- **Conversion Strategy:** One primary CTA. Let the hero dominate the initial viewport without hiding the next content cue. Use a static hero and non-pulsing CTA when reduced motion is requested; provide video controls. Pause hero media offscreen/hidden and keep the final hero message and CTA static under reduced motion.
- **CTA Placement:** Hero dominant (center/bottom) + Sticky nav CTA
- **Section Order:** Full-bleed Hero (headline + visual) > Single value prop strip > Key benefit or proof > Primary CTA

---

## Anti-Patterns (Do NOT Use)

- ❌ Pure white backgrounds

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
