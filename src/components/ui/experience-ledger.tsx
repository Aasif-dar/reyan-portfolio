"use client";

import * as React from "react";

/*
 * Experience ledger: every employer is a huge right-aligned wordmark with its
 * dates on the left; a row opens in place to show the role, the story and the
 * skills. Point at a row and a wash of pigment blooms behind its wordmark,
 * drifting after the pointer; the open row keeps its wash. The pigment is
 * painted on a small canvas per row (no WebGL, no images).
 *
 * Adapted from 21st.dev "Experience Timeline Section" (Pigment Experience
 * Ledger) by kedhareswer:
 * https://21st.dev/@kedhareswer/components/pigment-experience-ledger
 * Changes: the site's dark theme and Anton wordmarks, a green pigment, the
 * section heading and footnote moved to the caller, no italic (the body face
 * has no italic), and the entrance plays once the list scrolls into view.
 *
 * Click, Enter or Space opens a row; one row is open at a time.
 */

export type LedgerItem = {
  /** The wordmark. Keep it to a word or two. */
  company: string;
  role: string;
  /** Shown inside brackets, e.g. "2022 – now". */
  years: string;
  /** A footnote marker after the wordmark, e.g. "*". Explain it below the list. */
  mark?: string;
  summary?: string[];
  tags?: string[];
};

export type ExperienceLedgerProps = {
  items: LedgerItem[];
  /** Pigment: [core, body, edge]. */
  colors: [string, string, string];
  /** Peak pigment opacity, 0 to 1. */
  strength?: number;
  /** Row open at first. `null` starts closed. */
  defaultOpen?: number | null;
  /** Opacity of the dried pigment left behind closed rows, 0 to 1. */
  residue?: number;
  /** Paint tenure and age into the wash: longer roles, longer strokes. */
  ageing?: boolean;
  /** Label for the skill tags list. */
  tagsLabel?: string;
  className?: string;
};

// #region logic
function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): number[] {
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const v = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(v)) return [0, 0, 0];
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/** Pigment colour at t: 0 is the thin edge, 1 the dense core. */
function rampAt(edge: number[], body: number[], core: number[], t: number): number[] {
  const u = clamp(t, 0, 1);
  const a = u < 0.5 ? edge : body;
  const b = u < 0.5 ? body : core;
  const k = u < 0.5 ? u * 2 : (u - 0.5) * 2;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

/** Font size that fits `textWidth` (measured at `base`) into `avail`, never below `min`. */
function fitFont(base: number, textWidth: number, avail: number, min = 18): number {
  if (!(textWidth > 0) || textWidth <= avail) return base;
  return Math.max(min, Math.floor(((base * avail) / textWidth) * 100) / 100);
}

/** Deterministic 0..1 hash of an integer lattice point. */
function hash2(x: number, y: number, seed: number): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise, 0..1, stable for a given seed whatever the canvas size. */
function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/** The years a role spans, from "2019 – 2022", "2022 – now" or "2021". */
function tenureOf(years: string, now: number): { start: number; end: number; length: number } | null {
  const m = years.match(/(\d{4})\D+(\d{4}|now|present|current|today)/i);
  if (m) {
    const start = Number(m[1]);
    const end = /^\d{4}$/.test(m[2]) ? Number(m[2]) : now;
    return { start, end, length: Math.max(0.5, end - start) };
  }
  const one = years.match(/\d{4}/);
  if (!one) return null;
  const y = Number(one[0]);
  return { start: y, end: y, length: 0.5 };
}

/** How far a stroke reaches, as a share of its wordmark's width: longer tenure, longer stroke. */
function reachOf(length: number): number {
  return clamp(0.34 + length * 0.07, 0.38, 0.7);
}

/** How dry a row's pigment looks: 0 for a current role, up to 0.6 for one that ended a decade ago. */
function drynessOf(end: number, now: number): number {
  return clamp((now - end) / 12, 0, 0.6);
}
// #endregion logic

/* ------------------------------------------------------------- pigment */

type Blob = { ox: number; oy: number; r: number; w: number; ph: number; sp: number };

type Smear = {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
  img: ImageData | null;
  noise: Float32Array;
  hue: Float32Array;
  grain: Float32Array;
  low: Float32Array;
  bw: number;
  bh: number;
  cssW: number;
  cssH: number;
  headH: number;
  homeX: number;
  homeY: number;
  bleedX: number;
  nameW: number;
  reach: number;
  dry: number;
  dim: number;
  dimTarget: number;
  nameTop: number;
  nameH: number;
  lastActive: number;
  ramp: number[][];
  level: number;
  target: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  pointer: boolean;
  blobs: Blob[];
  seed: number;
  painted: boolean;
};

// The canvas reaches past its row above and below, so the wash fades out on
// its own instead of being cut by the row box, and up to BLEED_X to each side.
const BLEED = 64;
const BLEED_X = 40;
const MAX_BUFFER_W = 600;

// Seven pigment masses strung along a horizontal band, each with its own size,
// weight and slow drift.
function makeBlobs(seed: number): Blob[] {
  const r = (i: number) => hash2(i, 7, seed);
  const out: Blob[] = [];
  for (let i = 0; i < 7; i++) {
    out.push({
      ox: -1 + (2 * i) / 6 + (r(i) - 0.5) * 0.22,
      oy: (r(i + 20) - 0.5) * 0.9,
      r: 0.72 + r(i + 40) * 0.36 - Math.abs(i - 3) * 0.05,
      w: 0.8 + r(i + 60) * 0.45 + (i === 3 ? 0.25 : 0),
      ph: r(i + 80) * 6.28,
      sp: 0.18 + r(i + 100) * 0.34,
    });
  }
  return out;
}

function newSmear(seed: number): Smear {
  return {
    canvas: null,
    ctx: null,
    img: null,
    noise: new Float32Array(0),
    hue: new Float32Array(0),
    grain: new Float32Array(0),
    low: new Float32Array(0),
    bw: 0,
    bh: 0,
    cssW: 0,
    cssH: 0,
    headH: 0,
    homeX: 0,
    homeY: 0,
    bleedX: BLEED_X,
    nameW: 0,
    reach: 0.5,
    dry: 0,
    dim: 1,
    dimTarget: 1,
    nameTop: 0,
    nameH: 0,
    lastActive: 0,
    ramp: [],
    level: 0,
    target: 0,
    cx: 0,
    cy: 0,
    tx: 0,
    ty: 0,
    pointer: false,
    blobs: makeBlobs(seed),
    seed,
    painted: false,
  };
}

/** Where the wash rests when nothing points at it: centred on the wordmark. */
function homeOf(s: Smear): [number, number] {
  return [s.homeX ? s.bleedX + s.homeX : s.cssW * 0.6, BLEED + (s.homeY || s.headH * 0.5)];
}

// Size the pigment buffer to the row (plus its bleed). Noise is hashed from
// buffer coordinates, so the paper texture stays put while a row opens.
function sizeSmear(s: Smear, w: number, h: number, headH: number) {
  s.cssW = w + s.bleedX * 2;
  s.cssH = h + BLEED * 2;
  s.headH = headH || h;
  if (!s.canvas) return;
  const scale = clamp(s.cssW / MAX_BUFFER_W, 1.5, 3);
  const bw = Math.max(8, Math.round(s.cssW / scale));
  const bh = Math.max(8, Math.round((s.cssH / s.cssW) * bw));
  s.canvas.style.left = -s.bleedX + "px";
  s.canvas.style.width = "calc(100% + " + s.bleedX * 2 + "px)";
  if (bw === s.bw && bh === s.bh && s.img) return;
  s.bw = bw;
  s.bh = bh;
  s.canvas.width = bw;
  s.canvas.height = bh;
  s.ctx = s.canvas.getContext("2d");
  s.img = s.ctx ? s.ctx.createImageData(bw, bh) : null;
  const n = bw * bh;
  s.noise = new Float32Array(n);
  s.hue = new Float32Array(n);
  s.low = new Float32Array(n);
  s.grain = new Float32Array(n);
  const u = scale / 3; // keep the texture the same size in css px at any buffer scale
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const i = y * bw + x;
      const X = x * u;
      const Y = y * u;
      s.noise[i] =
        0.55 * valueNoise(X / 11, Y / 8, s.seed) +
        0.3 * valueNoise(X / 4, Y / 4, s.seed + 11) +
        0.15 * valueNoise(X / 1.6, Y / 1.6, s.seed + 17);
      // Rotated, isotropic lattice: an axis-stretched one shows as scanlines.
      s.hue[i] = valueNoise((0.8 * X + 0.6 * Y) / 20, (0.8 * Y - 0.6 * X) / 20, s.seed + 31);
      s.low[i] = valueNoise(X / 40, Y / 40, s.seed + 41);
      s.grain[i] = hash2(x, y, s.seed + 23);
    }
  }
  s.painted = false;
}

function paintSmear(s: Smear, time: number, strength: number, faint: boolean) {
  const ctx = s.ctx;
  const img = s.img;
  const ramp = s.ramp;
  if (!ctx || !img || ramp.length < 3) return;
  const data = img.data;
  data.fill(0);
  const level = s.level;
  if (level > 0.002) {
    const bw = s.bw;
    const bh = s.bh;
    const sc = s.cssW / bw;
    const grow = 1 - Math.pow(1 - clamp(level, 0, 1), 3);
    const narrow = s.cssW < 560;
    // The masses spread across the wordmark and always overlap, so the wash
    // stays one body of pigment instead of splitting into islands.
    const span = clamp((s.nameW || s.cssW * 0.3) * s.reach, 60, 320) * (0.5 + 0.5 * grow);
    const R = clamp(s.headH * (narrow ? 0.95 : 1.12), 70, 200) * (0.55 + 0.45 * grow);
    const dry = s.dry;
    // On a dark surface age only shows as heavier granulation (fading reads as mud).
    const fade = smoothstep(0, 0.35, level) * strength * (1 - dry * 0.08);
    const tooth = 0.76 + dry * 0.6;
    const [edge, body, core] = ramp;
    const n = s.blobs.length;
    const bx = new Float32Array(n);
    const by = new Float32Array(n);
    const br = new Float32Array(n);
    let x0 = bw;
    let x1 = 0;
    let y0 = bh;
    let y1 = 0;
    const SQ = 1.65; // vertical squash: the wash runs along the row
    for (let k = 0; k < n; k++) {
      const b = s.blobs[k];
      const px = s.cx + b.ox * span + Math.sin(time * b.sp + b.ph) * R * 0.12;
      const py = s.cy + b.oy * R * 0.4 + Math.cos(time * b.sp * 0.8 + b.ph) * R * 0.06;
      const rr = (b.r * R) / sc;
      bx[k] = px / sc;
      by[k] = py / sc;
      br[k] = rr * rr;
      x0 = Math.min(x0, bx[k] - rr);
      x1 = Math.max(x1, bx[k] + rr);
      y0 = Math.min(y0, by[k] - rr / SQ);
      y1 = Math.max(y1, by[k] + rr / SQ);
    }
    const xs = Math.max(0, Math.floor(x0));
    const xe = Math.min(bw - 1, Math.ceil(x1));
    const ys = Math.max(0, Math.floor(y0));
    const ye = Math.min(bh - 1, Math.ceil(y1));
    // Contain the wash to the band behind the wordmark, so small text never lands on pigment.
    const bandTop = s.nameH ? s.nameTop - s.nameH * 0.3 : 0;
    const bandBottom = s.nameH ? s.nameTop + s.nameH * 1.02 : s.headH - 6;
    const top = (BLEED + Math.max(0, bandTop)) / sc;
    const bottom = (BLEED + bandBottom) / sc;
    const feather = Math.min(36, (bandBottom - bandTop) * 0.4) / sc;
    const side = Math.max(s.bleedX - 4, 28) / sc;
    for (let y = ys; y <= ye; y++) {
      const env = smoothstep(top, top + feather, y) * (1 - smoothstep(bottom - feather, bottom, y));
      if (env <= 0) continue;
      for (let x = xs; x <= xe; x++) {
        let f = 0;
        for (let k = 0; k < n; k++) {
          const dx = x - bx[k];
          const dy = (y - by[k]) * SQ;
          const d2 = dx * dx + dy * dy;
          if (d2 < br[k]) {
            const q = 1 - d2 / br[k];
            f += q * q * s.blobs[k].w;
          }
        }
        f *= env * smoothstep(0, side, x) * (1 - smoothstep(bw - 1 - side, bw - 1, x));
        if (f < 0.04) continue;
        const i = y * bw + x;
        // Paper tooth breaks the edge up; a slower noise streaks the hue.
        const fe = f * (1 - tooth / 2 + tooth * s.noise[i]) + (s.low[i] - 0.5) * 0.24;
        const wash = smoothstep(0.2, 0.34, fe);
        // Pigment collects at the drying edge: a denser tide line.
        const rim = smoothstep(0.2, 0.3, fe) * (1 - smoothstep(0.3, 0.5, fe));
        const depth = clamp(smoothstep(0.3, 1.55, fe) + (s.hue[i] - 0.5) * 0.6 + rim * (0.55 + dry * 0.4), 0, 1);
        const c = rampAt(edge, body, core, faint ? 0.7 + depth * 0.3 : depth);
        const g = s.grain[i];
        const shade = 1 - rim * (0.07 + dry * 0.2) + (g - 0.5) * 0.05;
        const a = (wash * (0.86 + 0.14 * depth) + rim * 0.1) * (0.9 + 0.1 * g * (1 + dry)) * fade;
        const j = i * 4;
        data[j] = c[0] * shade;
        data[j + 1] = c[1] * shade;
        data[j + 2] = c[2] * shade;
        data[j + 3] = a > 1 ? 255 : a * 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  s.painted = level > 0.002;
}

/* ---------------------------------------------------------------- styles */

const CSS = `
.xl-root{position:relative;width:100%;container-type:inline-size;color:#fff;isolation:isolate;--xl-ease:cubic-bezier(.23,1,.32,1);--xl-pad:clamp(.5rem,1.1cqi,.9rem);--xl-muted:rgb(255 255 255/.62);--xl-line:rgb(255 255 255/.12)}
.xl-root *,.xl-root *::before,.xl-root *::after{box-sizing:border-box}
.xl-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--xl-line)}
.xl-row{position:relative;border-bottom:1px solid var(--xl-line)}
.xl-ink{position:absolute;left:-40px;top:-64px;width:calc(100% + 80px);height:calc(100% + 128px);max-width:none;display:block;z-index:0;pointer-events:none}
.xl-h{margin:0;font:inherit;position:relative;z-index:1}
.xl-trigger{appearance:none;background:none;border:0;margin:0;padding:clamp(1.1rem,2.3cqi,1.85rem) var(--xl-pad);width:100%;color:inherit;font:inherit;text-align:inherit;cursor:pointer;display:grid;grid-template-columns:minmax(8.5rem,15rem) minmax(0,1fr);align-items:center;column-gap:1.5rem;-webkit-tap-highlight-color:transparent;border-radius:4px}
.xl-trigger:focus-visible{outline:2px solid var(--color-mint,#14d997);outline-offset:-2px}
.xl-when{display:flex;align-items:center;gap:.85rem;font-size:clamp(.92rem,1.25cqi,1.06rem);letter-spacing:-.01em;color:var(--xl-muted);font-variant-numeric:tabular-nums;transition:color .2s ease,transform .3s var(--xl-ease)}
.xl-x{position:relative;display:block;width:.78rem;height:.78rem;flex:none;transition:transform .34s var(--xl-ease)}
.xl-x::before,.xl-x::after{content:'';position:absolute;left:0;top:50%;width:100%;height:1.5px;margin-top:-.75px;background:currentColor;border-radius:1px}
.xl-x::after{transform:rotate(90deg)}
.xl-row[data-open='true'] .xl-x{transform:rotate(45deg)}
.xl-namecell{display:flex;flex-direction:column;align-items:flex-end;min-width:0;text-align:right}
.xl-name{display:inline-block;white-space:nowrap;font-family:var(--font-display);font-size:clamp(2.75rem,9.5cqi,8rem);font-weight:400;letter-spacing:.005em;line-height:.9;text-transform:uppercase;padding:0 .02em .04em 0;transform-origin:100% 60%;transition:transform .32s var(--xl-ease)}
.xl-mark{font-size:.5em;vertical-align:.8em;margin-left:.06em;color:var(--color-mint,#14d997)}
.xl-role{display:inline-flex;align-items:center;gap:.55rem;margin-top:.7rem;font-size:.72rem;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--xl-muted);transition:color .3s ease}
.xl-trigger:active .xl-name{transform:translateX(-.06em) scale(.985);transition-duration:.12s}
@media (hover:hover) and (pointer:fine){.xl-trigger:hover .xl-name{transform:translateX(-.06em)}.xl-trigger:hover .xl-when{transform:translateX(.4rem);color:#fff}.xl-row[data-open='false'] .xl-trigger:hover .xl-x{transform:rotate(90deg)}}
.xl-row[data-lit='true'] .xl-when,.xl-row[data-lit='true'] .xl-role{color:#fff}
.xl-panel{display:grid;grid-template-rows:0fr;position:relative;z-index:1;transition:grid-template-rows .2s var(--xl-ease)}
.xl-row[data-open='true'] .xl-panel{grid-template-rows:1fr;transition-duration:.32s}
.xl-clip{overflow:hidden;min-height:0}
.xl-body{display:grid;grid-template-columns:minmax(8.5rem,15rem) minmax(0,1fr);column-gap:1.5rem;padding:.15rem var(--xl-pad) clamp(1.6rem,3.2cqi,2.6rem);opacity:0;transform:translateY(-6px);transition:opacity .14s ease,transform .22s var(--xl-ease)}
.xl-row[data-open='true'] .xl-body{opacity:1;transform:none;transition:opacity .28s ease .06s,transform .32s var(--xl-ease) .03s}
.xl-copy{grid-column:2;justify-self:end;font-size:1rem;line-height:1.6;max-width:56ch;color:rgb(255 255 255/.86);text-align:right}
.xl-copy p{margin:0 0 .8em}
.xl-copy p:last-of-type{margin-bottom:0}
.xl-tags{list-style:none;margin:1.1rem 0 0;padding:0;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.4rem}
.xl-tags li{font-size:.75rem;line-height:1;padding:.45rem .75rem;border:1px solid rgb(255 255 255/.28);border-radius:999px;color:#fff}
.xl-row{transition:opacity .7s ease calc(var(--i,0) * 70ms),transform .85s var(--xl-ease) calc(var(--i,0) * 70ms)}
.xl-root[data-enter='pending'] .xl-row{opacity:0;transform:translateY(24px)}
@container (max-width:640px){.xl-trigger{grid-template-columns:minmax(0,1fr);row-gap:.7rem}.xl-when{justify-content:space-between}.xl-namecell{align-items:flex-start;text-align:left}.xl-name{font-size:clamp(2.5rem,15cqi,4rem)}.xl-body{grid-template-columns:minmax(0,1fr)}.xl-copy{grid-column:1;justify-self:start;text-align:left}.xl-tags{justify-content:flex-start}}
@media (prefers-reduced-motion:reduce){.xl-root *,.xl-row{transition-duration:.01ms !important;transition-delay:0s !important}}
`;

/* ------------------------------------------------------------- component */

export function ExperienceLedger({
  items,
  colors,
  strength = 0.85,
  defaultOpen = 0,
  residue = 0.2,
  ageing = true,
  tagsLabel = "Skills",
  className,
}: ExperienceLedgerProps) {
  const uid = React.useId().replace(/:/g, "");
  const [openIndex, setOpenIndex] = React.useState<number | null>(defaultOpen ?? null);
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [focused, setFocused] = React.useState<number | null>(null);
  const [entered, setEntered] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const smears = React.useRef<Smear[]>([]);
  const rowEls = React.useRef<(HTMLLIElement | null)[]>([]);
  const nameEls = React.useRef<(HTMLSpanElement | null)[]>([]);
  const loop = React.useRef({ raf: 0, last: 0, frame: 0, clock: 0, visible: true, reduced: false });

  const ensureSmear = (i: number): Smear => {
    if (!smears.current[i]) smears.current[i] = newSmear(i * 7919 + 101);
    return smears.current[i];
  };

  const kick = React.useCallback(() => {
    const st = loop.current;
    if (st.raf || typeof window === "undefined") return;
    const tick = (now: number) => {
      st.raf = 0;
      const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 0.016;
      st.last = now;
      st.frame++;
      let alive = false;
      let moving = false;
      let breathing = false;
      for (const s of smears.current) {
        if (!s || !s.ctx) continue;
        const prevLevel = s.level;
        const prevX = s.cx;
        const prevY = s.cy;
        if (st.reduced) {
          if (s.dim !== s.dimTarget) s.painted = false;
          s.dim = s.dimTarget;
          s.level = s.target;
          s.cx = s.tx;
          s.cy = s.ty;
        } else {
          const tau = s.target > s.level ? 0.3 : 0.2;
          s.level += (s.target - s.level) * (1 - Math.exp(-dt / tau));
          if (Math.abs(s.target - s.level) < 0.002) s.level = s.target;
          const prevDim = s.dim;
          s.dim += (s.dimTarget - s.dim) * (1 - Math.exp(-dt / 0.2));
          if (Math.abs(s.dimTarget - s.dim) < 0.002) s.dim = s.dimTarget;
          if (s.dim !== prevDim) s.painted = false;
          const k = 1 - Math.exp(-dt / 0.26);
          s.cx += (s.tx - s.cx) * k;
          s.cy += (s.ty - s.cy) * k;
        }
        const changed =
          Math.abs(s.level - prevLevel) > 1e-4 || Math.abs(s.cx - prevX) > 0.05 || Math.abs(s.cy - prevY) > 0.05;
        if (changed) moving = true;
        const active = s.level > 0.002 || s.target > 0;
        // A settled wash keeps breathing for a few seconds after the last
        // pointer or focus activity, then holds its frame and the loop sleeps.
        const breathes = active && !st.reduced && now - s.lastActive < 3000;
        if (breathes) breathing = true;
        if (active) alive = true;
        if (active || s.painted) {
          if (changed || !s.painted || (breathes && st.frame % 2 === 0) || !active)
            paintSmear(s, st.clock, Math.min(1, strength * 1.1) * s.dim, s.dim < 0.6);
        }
      }
      if (breathing) st.clock += dt;
      const keepGoing = st.visible && alive && (moving || breathing);
      if (keepGoing) st.raf = requestAnimationFrame(tick);
      else st.last = 0;
    };
    st.raf = requestAnimationFrame(tick);
  }, [strength]);

  // Pigment colours and each row's reach and dryness, from its dates.
  const rampKey = colors.join(",") + "|" + (ageing ? "age" : "") + "|" + items.map((it) => it.years).join(";");
  React.useEffect(() => {
    const st = loop.current;
    st.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now = new Date().getFullYear();
    const base = colors.map(hexToRgb);
    // On a dark page the palest stop leans toward the body colour and keeps its saturation.
    const ramp = [base[2].map((v, j) => v * 0.65 + base[1][j] * 0.35), base[1], base[0]];
    items.forEach((it, i) => {
      const s = ensureSmear(i);
      s.ramp = ramp;
      const span = ageing ? tenureOf(it.years, now) : null;
      s.reach = span ? reachOf(span.length) : 0.5;
      s.dry = span ? drynessOf(span.end, now) : 0;
      s.painted = false;
    });
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rampKey, kick]);

  // Targets: the hovered, focused and open rows hold pigment.
  React.useEffect(() => {
    items.forEach((_, i) => {
      const s = ensureSmear(i);
      const pointed = i === hovered || i === focused;
      const elsewhere = (hovered !== null && hovered !== i) || (focused !== null && focused !== i);
      // One focal point: the open row's wash steps back while another row is
      // pointed at. Closed rows keep a faint dried residue.
      const open = i === openIndex;
      const rest = Math.min(0.5, residue * (0.55 + s.dry * 0.75));
      const next = pointed || open ? 1 : residue > 0 ? 0.75 : 0;
      const dim = pointed ? 1 : open ? (elsewhere ? 0.22 : 1) : rest;
      if (next !== s.target || dim !== s.dimTarget) s.lastActive = performance.now();
      s.target = next;
      s.dimTarget = dim;
      if (!s.pointer) [s.tx, s.ty] = homeOf(s);
    });
    kick();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex, hovered, focused, items.length, residue, rampKey, kick]);

  // Row sizes feed the pigment buffers; the root width refits the wordmarks.
  const itemsKey = items.map((it) => it.company).join("|");
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fit = () => {
      nameEls.current.forEach((el) => {
        if (!el || !el.parentElement) return;
        el.style.fontSize = "";
        const base = parseFloat(getComputedStyle(el).fontSize) || 64;
        const size = fitFont(base, el.scrollWidth, el.parentElement.clientWidth);
        if (size !== base) el.style.fontSize = size + "px";
      });
    };
    const sizeRow = (i: number) => {
      const li = rowEls.current[i];
      if (!li) return;
      const s = ensureSmear(i);
      const head = li.querySelector(".xl-trigger") as HTMLElement | null;
      const first = !s.cssW;
      s.bleedX = clamp(Math.floor(li.getBoundingClientRect().left - root.getBoundingClientRect().left) - 4, 0, BLEED_X);
      sizeSmear(s, li.clientWidth, li.offsetHeight, head ? head.offsetHeight : li.offsetHeight);
      const nm = nameEls.current[i];
      if (nm) {
        const lr = li.getBoundingClientRect();
        const nr = nm.getBoundingClientRect();
        s.homeX = nr.left - lr.left + nr.width / 2;
        s.nameTop = nr.top - lr.top;
        s.nameH = nr.height;
        s.homeY = s.nameTop + nr.height * 0.5;
        s.nameW = nr.width;
      }
      if (first || !s.pointer) {
        [s.tx, s.ty] = homeOf(s);
        if (first) {
          s.cx = s.tx;
          s.cy = s.ty;
        }
      }
    };
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        if (e.target === root) {
          fit();
          rowEls.current.forEach((_, i) => sizeRow(i));
        } else {
          const i = rowEls.current.indexOf(e.target as HTMLLIElement);
          if (i > -1) sizeRow(i);
        }
      }
      kick();
    });
    ro.observe(root);
    rowEls.current.forEach((li) => li && ro.observe(li));
    fit();
    rowEls.current.forEach((_, i) => sizeRow(i));
    document.fonts?.ready.then(fit).catch(() => {});
    kick();
    return () => ro.disconnect();
  }, [itemsKey, kick]);

  // Pause the pigment off screen and in background tabs; play the entrance once.
  React.useEffect(() => {
    const root = rootRef.current;
    const st = loop.current;
    if (!root) return;
    const io = new IntersectionObserver(
      ([e]) => {
        st.visible = e.isIntersecting;
        if (e.isIntersecting) {
          setEntered(true);
          kick();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(root);
    const vis = () => {
      st.visible = document.visibilityState === "visible";
      if (st.visible) kick();
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [kick]);

  React.useEffect(() => {
    const st = loop.current;
    return () => {
      if (st.raf) cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, []);

  const toggle = (i: number) => {
    // A click hands the wash back to its wordmark.
    const s = ensureSmear(i);
    s.pointer = false;
    [s.tx, s.ty] = homeOf(s);
    setOpenIndex((current) => (current === i ? null : i));
  };

  const onMove = (i: number, e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const li = rowEls.current[i];
    if (!li) return;
    const s = ensureSmear(i);
    const r = li.getBoundingClientRect();
    // Lean toward the pointer, but stay on the wordmark.
    const hx = homeOf(s)[0];
    const w = s.nameW || s.cssW * 0.3;
    s.tx = clamp(hx + (e.clientX - r.left + s.bleedX - hx) * 0.35, hx - w * 0.18, hx + w * 0.12);
    // The event's timestamp shares performance.now()'s clock.
    s.lastActive = e.timeStamp;
    const y0 = s.nameH ? s.nameTop + s.nameH * 0.3 : s.headH * 0.35;
    const y1 = s.nameH ? s.nameTop + s.nameH * 0.7 : s.headH * 0.7;
    s.ty = BLEED + clamp(e.clientY - r.top, y0, y1);
    // A fresh bloom starts where the pointer came in.
    if (s.level < 0.05) {
      s.cx = s.tx;
      s.cy = s.ty;
    }
    s.pointer = true;
    kick();
  };

  const onLeave = (i: number) => {
    const s = ensureSmear(i);
    s.pointer = false;
    [s.tx, s.ty] = homeOf(s);
    setHovered((h) => (h === i ? null : h));
  };

  return (
    <div
      ref={rootRef}
      className={"xl-root" + (className ? " " + className : "")}
      data-enter={entered ? "done" : "pending"}
    >
      <style>{CSS}</style>
      <ol className="xl-list">
        {items.map((it, i) => {
          const isOpen = openIndex === i;
          const lit = isOpen || hovered === i || focused === i;
          const btnId = uid + "-b" + i;
          const panelId = uid + "-p" + i;
          return (
            <li
              key={it.company + i}
              ref={(el) => {
                rowEls.current[i] = el;
              }}
              className="xl-row"
              data-open={isOpen ? "true" : "false"}
              data-lit={lit ? "true" : "false"}
              style={{ "--i": i + 1 } as React.CSSProperties}
              onPointerEnter={(e) => {
                if (e.pointerType !== "touch") setHovered(i);
                onMove(i, e);
              }}
              onPointerMove={(e) => onMove(i, e)}
              onPointerLeave={() => onLeave(i)}
            >
              <canvas
                className="xl-ink"
                aria-hidden="true"
                ref={(el) => {
                  const s = ensureSmear(i);
                  if (el && s.canvas !== el) {
                    s.canvas = el;
                    s.ctx = null;
                    s.img = null;
                    s.bw = 0;
                    s.bh = 0;
                    if (s.cssW) sizeSmear(s, s.cssW - s.bleedX * 2, s.cssH - BLEED * 2, s.headH);
                  }
                }}
              />
              <h3 className="xl-h">
                <button
                  type="button"
                  id={btnId}
                  className="xl-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(i)}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) {
                      ensureSmear(i).lastActive = performance.now();
                      setFocused(i);
                    }
                  }}
                  onBlur={() => setFocused((f) => (f === i ? null : f))}
                >
                  <span className="xl-when">
                    <span>({it.years})</span>
                    <span className="xl-x" aria-hidden="true" />
                  </span>
                  <span className="xl-namecell">
                    <span
                      className="xl-name"
                      ref={(el) => {
                        nameEls.current[i] = el;
                      }}
                    >
                      {it.company}
                      {it.mark && (
                        <span className="xl-mark" aria-hidden="true">
                          {it.mark}
                        </span>
                      )}
                    </span>
                    <span className="xl-role">{it.role}</span>
                  </span>
                </button>
              </h3>
              <div id={panelId} className="xl-panel" role="region" aria-labelledby={btnId} aria-hidden={!isOpen}>
                <div className="xl-clip">
                  <div className="xl-body">
                    <div className="xl-copy">
                      {it.summary?.map((p, k) => <p key={k}>{p}</p>)}
                      {it.tags && it.tags.length > 0 && (
                        <ul className="xl-tags" aria-label={tagsLabel}>
                          {it.tags.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
