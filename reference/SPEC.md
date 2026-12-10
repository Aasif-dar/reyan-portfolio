# Reference spec: Reyan portfolio

Source: `reference/refrenceporfolio.mp4`: 1280×720, 30 fps, 33.4 s. It was checked against `01-hero.jpg`,
`02-designs-reels.jpg`, `03-commercial.jpg` and `04-cta.jpg`.

**The reference wins.** Where this spec and any default, library or skill recommendation disagree, follow this spec.

## How to read this spec

- **Frames.** The frames are in `reference/frames/f_NNN.jpg`, extracted at 4 fps. Frame `f_NNN` shows time **t = (NNN − 1) × 0.25 s**.
- **Positions** are percentages of the 1280×720 frame. `x` runs left to right and `y` runs top to bottom.
- **`W` and `H`** stand for frame width and frame height.
- **Text sizes.** Text boxes are measured on the ink: cap top to baseline, or descender bottom where the text has one.
  The `font-size` column converts that measurement to a CSS size with the font metrics below.
- **Colours** were sampled from the frames with `python reference/sample_colors.py`. They are not guesses.
- **The subject in the reel.** The reel shows another creator: the name "GAUTAM", the handle `@motionbygautam`
  and his photos. On the site these are **placeholders for Reyan** in `src/data/site.ts`.

---

## 1. Global

### 1.1 Palette (sampled)

| Token | Hex | Where it was sampled |
|---|---|---|
| `bg-top` | `#000202` | page background at y = 0% (f_061, x = 6) |
| `bg-17` | `#000403` | y = 17% |
| `bg-33` | `#010907` | y = 33% |
| `bg-50` | `#040c0a` | y = 50% |
| `bg-67` | `#081212` | y = 67% |
| `bg-83` | `#0e1a18` | y = 83% |
| `bg-bottom` | `#132320` | y = 97% |
| `glow-bottom` | `#152522` to `#1a2a29` | bottom row, brightest at the lower-left quarter (x ≈ 10–30%) |
| `disc` | `#000000` | inside of the big background disc |
| `disc-rim` | `#212b2a` | 1–3 px rim of the disc (f_098) |
| `hero-1` | `#26ffc1` | PORTFOLIO, top of the letters |
| `hero-2` | `#20d498` | PORTFOLIO, about 28% down the letters |
| `hero-3` | `#189c71` | PORTFOLIO, middle |
| `hero-4` | `#126449` | PORTFOLIO, about 70% down |
| `hero-5` | `#0c3729` | PORTFOLIO, about 88% down |
| `hero-6` | `#081e17` | PORTFOLIO, bottom edge, almost background |
| `hero-sm-1` | `#1fffc6` | NAME (GAUTAM) top; VISUAL DESIGNER top `#1fe9a7` |
| `hero-sm-2` | `#1ae4a1` | NAME, middle |
| `hero-sm-3` | `#12a171` | NAME bottom; VISUAL DESIGNER bottom `#17a777` |
| `title-base` | `#15cb8e` | DESIGNS and READY, most of the word. REELS EDITS measures `#18d897` and COMMERCIAL EDITING `#19d193` |
| `title-shine` | `#4cffc4` | highlight band in the title sheen (peaks at `#56ffc8` on READY) |
| `accent` (handle green) | `#14d997` | `@handle` and "follow for more" (f_121) |
| `ring` | `#16d897` | CTA ring. This is the same green as `accent` within compression error |
| `ring-fill` | `#ffffff` | white disc inside the ring |
| `text` | `#ffffff` | "Upgrade Yourself", "with"; "Hello i'm" samples `#fcffff` |
| `card-border` | `#4887e6` | core of the 2–3 px border on carousel cards (median of 46 edge samples, f_041) |
| `card-glow` | `#0b1e3a` | outer falloff of the card border glow |

### 1.2 Fonts

| Role | Google Font | How to set it |
|---|---|---|
| Display: all-caps condensed headlines | **Anton** (400) | Compress glyphs horizontally to about **63%** (`scaleX`). Per word, fitted to the reel's widths at 1280×720: PORTFOLIO 0.59, NAME 0.59, VISUAL DESIGNER 0.606, DESIGNS 0.629, REELS EDITS 0.612, COMMERCIAL EDITING 0.616, READY 0.627, TO 0.726 |
| Body: greeting, list, CTA lines | **Inter Tight** (400; 500 is acceptable) | `letter-spacing: -0.05em` (measured: the reference is 10.8% narrower than Inter Tight at default tracking) |

Why these two:
- **Anton.** The reel's face looks like a Druk-style compressed grotesk with uniform heavy strokes. I fitted 13 candidates to the
  reference width. Anton compressed to 63% matches stroke weight and shapes: the square-shouldered D, O and S, the
  spurred G with its flat bar, the straight R leg and the tight sidebearings. Fonts that are narrow by design, such as League Gothic
  at wdth 75 and Six Caps, have about the right proportions but are clearly too light. Bebas Neue at 63% is close in
  shape but lighter. Comparison sheets: `scratchpad/fonts/dfit_FIT.png`, `bfit_FIT.png`.
- **Inter Tight.** The body is a Helvetica Neue-style neo-grotesk set very tight: horizontal terminals,
  single-storey g, double-storey a and a narrow f. Inter Tight has those letterforms and is the narrowest
  candidate at default tracking (112% of the reference). Inter, Hanken Grotesk, Geist and Arimo come out at
  121–131%. Arimo's angled terminals also don't match.

Font metrics used for sizing: Anton cap height = **0.859 em** (measured from a rendered "H"; an earlier draft said 0.839,
which made every display size about 2.5% too large). Inter Tight cap height = 0.728 em and x-height = 0.545 em.
All display font sizes below use 0.859.

### 1.3 Background (shared by every scene)

- **Gradient.** The table in 1.1 is one column at the left edge. The background is actually a **wide radial glow** from
  the lower left: brighter on the left than the right at the same height, and pure black in the top-right corner.
  I fitted it to 2,766 empty-frame samples (f_098, outside the disc), giving an ellipse centred at (31% W, 175% H)
  with radii (70% W, 69% H). Stops are given as d = distance in ellipse radii:
  d 1.1 `#182825` · 1.2 `#152522` · 1.3 `#11201d` · 1.4 `#0f1c1a` · 1.5 `#0b1816` · 1.6 `#081310` · 1.7 `#050f0d` ·
  1.8 `#020a08` · 2.0 `#010705` · 2.1 `#000403` · 2.2 `#000201` · ≥ 2.4 `#000000`.
- **Disc.** A circle centred at (50%, 50%), radius 56% H (diameter 63.3% W), with a 1–3 px rim in `disc-rim`.
  It sits above the gradient and below all content. It is a large dark "porthole".
  The disc is **not flat black**: it is `#000` down to ≈ 55% of the frame height, then lifts to `#121f1f` at the bottom edge.
  Along the disc's own height (the disc runs from −6.25% to 106.25% of the frame) the stops are:
  0–55% `#000`, 65% `#000404`, 71% `#010907`, 77% `#050e0d`, 83% `#081212`, 89% `#0d1a1a`, 94% `#121f1f`.
- **Dust.** A few tiny specks drift over the disc and background at about 10–20% opacity, 1–2 px. This is ambient and optional.
- **Intro iris** (0–1.25 s, ease-out-expo). At t = 0 two circles are visible:
  - an outer rim, radius ≈ 75% H, which expands past the frame and fades;
  - an inner black disc, radius ≈ 38% H, which grows to the resting 56% H.

### 1.4 Headline treatments

1. **Hero gradient** (PORTFOLIO, NAME, VISUAL DESIGNER). A vertical fill over the word's cap box:
   - PORTFOLIO: `hero-1` 5% → `hero-2` 28% → `hero-3` 50% → `hero-4` 70% → `hero-5` 88% → `hero-6` 100%.
     The bottom of the word melts into the background.
   - NAME and VISUAL DESIGNER: `hero-sm-1` 0% → `hero-sm-2` 45% → `hero-sm-3` 100%. These are brighter at the bottom than PORTFOLIO.
   - Surface: a fine diagonal **halftone dot screen** at about 4 px pitch (720p) and about 6–8% contrast over the fill, plus a thin
     **light bevel**: a 1–2 px lighter rim along the outer edges (≈ `rgba(190,255,235,0.45)`).
2. **Title sheen** (DESIGNS, REELS EDITS, COMMERCIAL EDITING, READY, TO). A fill across the word whose bright band leans
   about 30° from vertical, further left at the top (CSS `linear-gradient(62deg, …)` over a 200%-wide box; measured on
   DESIGNS f_028–f_029 and READY f_121):
   - **At rest:** `title-base` from 0% to ≈ 60%, ramping to `title-shine` by 100%.
     REELS EDITS at rest: `#18d897` … `#29e8a8` (80%) … `#4cffc7` (100%).
   - **Shine sweep:** on entry, a bright band ≈ 20% of the word wide travels left → right in ≈ 1.0 s (ease-in-out)
     and **parks at the right end**, which is the resting state above. This was measured on DESIGNS (f_027 → f_030) and REELS EDITS (f_056 → f_066).
   - **READY and TO** are static. The band is parked at ≈ 63% of READY's width at mid-height (`#18cb8f` → `#3defb0` →
     `#4bfcbe` → `#31e4a8`; ≈ 70–80% near the bottom because of the lean). In CSS: background position 37%.
   - **Bevel:** the same thin light rim as above. There is no halftone.

### 1.5 Scene transitions and global timeline

| t (s) | Event |
|---|---|
| 0.00 – 6.00 | Scene 1 Hero builds |
| 6.00 – 6.75 | **Push down**: the next scene drops in from above and the hero slides out through the bottom (ease-in-out-quart) |
| 6.75 – 12.75 | Scene 2 Designs (title, then the camera pans up to the carousel) |
| 12.75 – 13.50 | **Push down** + crossfade: the Reels scene drops in from above and the carousel slides out and fades |
| 13.50 – 17.75 | Scene 3 Reels |
| 17.75 – 18.25 | **Push left**: Commercial enters from the right and Reels exits left |
| 18.25 – 22.75 | Scene 4 Commercial |
| 23.00 – 24.00 | Fade to the background (content opacity 1 → 0) |
| 24.00 – 24.50 | Empty background with the disc |
| 24.50 – 31.25 | Scene 5 CTA builds and holds |
| 31.50 – 32.50 | Fade to black; black until 33.4 |

Easing names map to CSS as follows:
- `out-expo` = `cubic-bezier(0.16,1,0.3,1)`
- `out-cubic` = `cubic-bezier(0.33,1,0.68,1)`
- `in-out-quart` = `cubic-bezier(0.76,0,0.24,1)`
- `out-back` = `cubic-bezier(0.34,1.56,0.64,1)`

---

## 2. Scene 1: Hero (0–6 s, settled frame f_024, image 01-hero.jpg)

Layers, back to front: background → disc → **PORTFOLIO** → **photo** → greeting, NAME, VISUAL DESIGNER, list.

| Element | Box (x / y, % of frame) | Size | Colour |
|---|---|---|---|
| "PORTFOLIO" | x 5.0–94.1 / y 4.4–65.8 | cap 61.4% H → **font-size 71.5% H**; width 89.1% W | hero gradient + halftone + bevel |
| Photo (grayscale cutout, waist up) | x 31.6–64.8 / top 14.4, bottom-anchored (runs off the frame bottom) | ≈ 33% W × 85.6% H; head centre x ≈ 47% | full grayscale |
| "Hello i'm" (curly ’) | x 5.5–20.2 / y 66.2–72.4 | cap 6.1% H → **font-size 8.4% H** | `#fcffff` |
| NAME ("GAUTAM" → Reyan) | x 5.5–27.0 / y 74.7–93.3 | cap 18.6% H → **font-size 21.65% H** | hero-sm gradient + halftone |
| "VISUAL DESIGNER" | x 66.6–94.5 / y 65.4–76.8 | cap 11.4% H → **font-size 13.27% H** | hero-sm gradient |
| Skills list, 2×2 grid | column 1 x 67.3, column 2 x 80.1; row 1 baseline 85.1, row 2 baseline 93.3 | cap ≈ 4.2% H → **font-size 6.2% H, weight 500, tracking −0.04em** (matched by eye; 5.7% read too small and light); row pitch 8.2% H | `#ffffff`; the bullet "•" touches the word |

List contents in order: `•Editing` `•Designing` / `•Motion` `•Branding`. That is **four items revealed one by one. They do not cycle.**

### Animations

| t (s) | Element | Motion | Easing |
|---|---|---|---|
| 0.00–1.25 | Disc | Iris (see 1.3) | out-expo |
| 0.25–0.75 | Photo | Rises from below the frame (top ≈ 100% → 22.8%) | out-expo |
| 0.75–6.00 | Photo | Slow drift up, top 22.8% → 14.4% | out-cubic (long) |
| 0.75–2.00 | PORTFOLIO | Fades in **in place**, opacity 0 → 1 while brightening from dark green (≈ `#0c3d2b`) to the full gradient | out-cubic |
| 2.00–2.50 | "Hello i'm" | Opacity 0 → 1 | out-cubic |
| 2.75–3.25 | NAME | Opacity 0 → 1, brightening dark → full | out-cubic |
| 3.50–4.00 | VISUAL DESIGNER | Opacity 0 → 1 | out-cubic |
| 4.25–4.75 | •Editing | Opacity 0 → 1 | out-cubic |
| 4.75–5.25 | •Designing | Opacity 0 → 1 | out-cubic |
| 5.25–5.75 | •Motion | Opacity 0 → 1 | out-cubic |
| 5.75– | •Branding | Opacity 0 → 1; the push-down starts before it reaches full opacity | out-cubic |

---

## 3. Scene 2: Designs (6.75–12.75 s, frames f_028, f_041, image 02 top row)

### 3a. Title

| Element | Box | Size | Colour |
|---|---|---|---|
| "DESIGNS" | x 18.8–74.4 / y 30.3–76.1 (centre x 46.6%, about **3.4% left of centre**) | cap 45.8% H → **font-size 52.8% H** (53.3% by formula, 52.8% matched the width) | title sheen |

- **Entry** (6.0–6.75 s). DESIGNS drops in from above the frame with the push-down transition. It lands at y 30.3% (f_027) with
  a slight overshoot.
- **Shine sweep** from 6.75 to 7.75 s.
- **Cards peeking** (6.75–7.75 s). The bottom of the carousel (already rotating) is visible at the top edge, y 0–10%.
- **Camera pan** (8.0–9.0 s, in-out-quart). Everything moves down by **73% H**: DESIGNS exits through the bottom and the carousel arrives at centre.

### 3b. Curved 3D carousel (settled from 9.0 s)

A ring of **10 poster cards** on a cylinder (36° apart). Cards face outward, the centre card faces the camera, and the ring rotates
**right → left**.

| Slot | Card box | Scale vs centre | Notes |
|---|---|---|---|
| 0 (centre) | x ≈ 33.3–66.6 / y 19.2–89.3 | 1.00 | ≈ 33% W × 70% H; aspect ≈ 0.83 (4:5 poster + border) |
| ±1 | left x ≈ 12–31, right x ≈ 69–88 / y ≈ 31–77 | ≈ 0.66 | rotated about ±36° in Y; the inner edge is taller than the outer edge |
| ±2 | x ≈ 0–3 and 97–100 (cut by the frame) / y ≈ 42–67 | ≈ 0.36 | about ±72° |

- **Vertical centre** of the carousel: y ≈ 54%.
- **Card style.** Rounded corners (≈ 5–6% of card width). Border 2–3 px `card-border` with an outer glow
  falling off to `card-glow` (≈ `0 0 12px rgba(72,135,230,.45)`). No other frame.
- **Speed.** Slow at first, about 1 card per 1.25 s (9.0–11.0 s). It then **accelerates** to about 1 card per 0.25–0.3 s
  (11.0–12.75 s) into the transition (ease-in).
- **Poster order seen:** Christmas (red), ProArt laptop, AirPods Max, Vadilal kite, Nike "Elevate", GoPro Hero 13,
  "Some things aren't meant to melt", Earth 2056, Republic Day, Aurum perfume. These are the other creator's work,
  so they are placeholders on the site.

---

## 4. Scene 3: Reels (13.5–17.75 s, frame f_061, image 02 bottom row)

| Element | Box | Size | Colour |
|---|---|---|---|
| "REELS EDITS" | x 30.2–63.9 / y 3.3–22.8 (centre x 47%) | cap 19.4% H → **font-size 22.58% H** | title sheen |
| Video 1 (9:16) | x 11.3–31.6 / y 27.2–91.4 | 20.3% W wide | plain video, **square corners, no border** |
| Video 2 (9:16) | x 39.8–60.1 / same y | | |
| Video 3 (9:16) | x 68.8–89.0 / same y | | gap between videos ≈ 8.2% W |

- **Entry** (12.75–13.5 s). The whole scene drops in from above, so the videos appear before the title (f_053), then settles
  (out-expo). The videos fade from ≈ 30% to 100% during the drop.
- **Title shine sweep** from 14.0 to 15.0 s. It is parked at the right end by 16.5 s.
- **Videos** play muted on loop the whole time.

## 5. Scene 4: Commercial (18.25–22.75 s, frame f_085, image 03)

| Element | Box | Size | Colour |
|---|---|---|---|
| "COMMERCIAL EDITING" | x 18.1–77.8 / y 8.6–27.8 (centre x 48%) | cap 19.2% H → **font-size 22% H** (22.35% by formula, 22% matched the width) | title sheen |
| Video 1 (16:9) | x 7.8–50.7 / y 35.8–78.9 | 42.9% W | plain, **square corners, no border** |
| Video 2 (16:9) | x 52.4–95.2 / same y | | gap ≈ 1.7% W; the group sits ≈ 1.5% right of centre |

- **Entry** (17.75–18.25 s). Pushes in from the right (in-out-quart). Title shine sweep on arrival.
- **Exit** (23.0–24.0 s). The whole scene fades to the empty background.

## 6. Scene 5: CTA (24.5–33.4 s, frame f_121, image 04)

Layers, back to front: background → disc → READY, TO → **ring** → **photo** (casts a soft shadow onto the ring's white disc) →
text lines.

| Element | Box | Size | Colour |
|---|---|---|---|
| "READY" | x 5.2–43.4 / y 4.4–45.6 | cap 41.1% H → **font-size 47.85% H** | title sheen (static, band at ≈ 63%) |
| "TO" | x 74.2–90.6 / y 5.8–47.5 (sits ≈ 1.4% lower than READY) | cap 41.7% H → **font-size 48% H** | title sheen |
| Ring | centre (62.5%, 29.6%); outer radius 21.1% H; band 6.7% H; inner radius 14.4% H | diameter 42.3% H | ring `#16d897`, fill `#ffffff` |
| Photo (grayscale cutout, arms crossed) | x ≈ 36–76 / top 11.1, bottom-anchored | ≈ 40% W × 89% H; head overlaps the ring's left side and the Y of READY | grayscale; soft drop shadow (offset right) |
| "Upgrade Yourself" | x 5.2–38.9 / y 57.6–66.5 | **font-size ≈ 9% H** | `#ffffff` |
| "with" | x 80.6–88.3 / y 59.4–65.8 | **font-size ≈ 8.5% H** | `#ffffff` |
| `@handle` | x 5.2–32.3 / y 76.1–81.9 | **font-size 6% H, weight 500, tracking −0.04em** | `accent #14d997` |
| "follow for more" | x 77.3–97.3 / y 76.7–80.6 | **font-size 6% H, weight 500** (the same size as the handle) | `accent #14d997` |

### Animations

| t (s) | Element | Motion | Easing |
|---|---|---|---|
| 24.50 | READY | Appears in under 0.25 s (fast fade + slight drop) | out-expo |
| 24.75 | TO | Fades in (≈ 0.4 s) | out-cubic |
| 25.50–26.00 | "Upgrade" then "Yourself" | Word-by-word fade, ≈ 0.25 s apart | out-cubic |
| 26.00–26.25 | "with" | Fade | out-cubic |
| 26.25–27.00 | Photo | Rises from below (top 57.5% → 28.6% → 11.1%) | out-expo |
| 26.75–27.00 | `@handle` | Fade | out-cubic |
| 27.00–27.75 | Ring | A green disc scales up from 0 behind the head, then the white inner disc scales up from 0, leaving the ring | out-back |
| 27.25–27.75 | "follow", "for", "more" | Word-by-word fade | out-cubic |
| 28.00–31.25 | Everything | Hold | – |
| 31.50–32.50 | Everything | Fade to black (the white disc dims first) | linear |

---

## 7. Where the reel differs from the written brief

1. **Skills list.** The reel shows four items (Editing, Designing, Motion, **Branding**) revealed one at a time in a 2×2
   grid. They never cycle.
2. **CTA circle.** It is a **green ring with a white fill**, not a solid green circle, and it builds in two steps.
3. **Off-centre placements.** DESIGNS (−3.4%), REELS EDITS (−3%), COMMERCIAL EDITING (−2%) and the commercial video pair (+1.5%) are
   slightly off-centre in the reel. TO also sits 1.4% lower than READY.
4. **Direction of the scene changes.** Scenes 1→2→3 change by content **dropping in from above** (a push down), and 3→4 pushes
   **left**. On a scrolling page, new content naturally rises from below.
5. **Name and handle.** The reel says "GAUTAM" and `@motionbygautam`. The site uses Reyan's details, which are placeholders until supplied.

## 8. How the site follows the reel (decided 2026-12-10: "do what exactly was in the reference")

1. **One 16:9 frame on every screen.** The page is the reel: a sticky, letterboxed 16:9 stage, played by scrolling. Each
   scroll step (one wheel flick, key press or swipe) moves to the next scene, and the page always comes to rest on a scene,
   never half-way through a transition. On a phone the frame sits letterboxed in the middle of the screen.
2. **Scene changes follow the reel's directions**, including the push down from 1→2→3 (point 4 above).
3. **No visible navbar or footer**, because the reel has neither. The navbar appears only when it receives keyboard focus.
4. **Small additions for access, all hidden in the reel's own frames:** a carousel pause button shown only on keyboard focus,
   a play cue on a video only on hover or focus, and a full player with sound when a video is clicked.
5. **Reduced motion:** scenes crossfade instead of sliding, builds show their final state, and the carousel stands still.
6. **Videos** come from Reyan's Google Drive folder by link (never stored in the repo). The reel's own videos and posters
   belong to the other creator and are not used.
