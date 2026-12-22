"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import type { ServiceShape } from "@/data/services";
import { cn } from "@/lib/utils";

/*
 * A glowing cloud of particles that morphs between 3D shapes, driven by a
 * motion value (the Services scroll position): 0 = the first shape, 1 = the
 * second, and so on. Between two shapes every particle travels from its spot
 * in one to its spot in the next, with a small stagger and an outward drift
 * half-way, so the cloud breaks up and re-forms.
 *
 * Drawn on a 2D canvas (no WebGL, no dependencies): each particle is a tiny
 * square, brighter and larger the nearer it is, added with "lighter" blending.
 * The shape sways slowly in 3D and leans toward the pointer. The loop only
 * runs while the canvas is on screen. Under reduced motion the shape holds
 * still and switches between shapes without the in-between morph.
 */

export type ParticleShape = ServiceShape | "sphere";

type Points = Float32Array;

/** Deterministic pseudo-random numbers (mulberry32), so shapes are identical on every render. */
function random(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rand = () => number;
type Put = (x: number, y: number, z: number) => void;

/** A point on a circle of radius r in the XY plane, with a little thickness. */
function ring(rand: Rand, put: Put, r: number, tube: number, cx = 0, cy = 0) {
  const a = rand() * Math.PI * 2;
  const rr = r + (rand() - 0.5) * tube;
  put(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, (rand() - 0.5) * tube);
}

/** A point inside the triangle (a, b, c) in the XY plane. */
function triangle(rand: Rand, put: Put, tri: number[][], depth: number, edge: boolean) {
  const [a, b, c] = tri;
  if (edge) {
    const k = Math.floor(rand() * 3);
    const p = tri[k];
    const q = tri[(k + 1) % 3];
    const t = rand();
    put(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, (rand() - 0.5) * depth);
    return;
  }
  let u = rand();
  let v = rand();
  if (u + v > 1) {
    u = 1 - u;
    v = 1 - v;
  }
  put(a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, (rand() - 0.5) * depth);
}

/** A point on the outline of a rounded rectangle centred at the origin. */
function roundedRect(rand: Rand, w: number, h: number, r: number): [number, number] {
  const sx = w - 2 * r;
  const sy = h - 2 * r;
  const arc = (Math.PI * r) / 2;
  const total = 2 * sx + 2 * sy + 4 * arc;
  let d = rand() * total;
  const hw = w / 2;
  const hh = h / 2;
  const segments: [number, (t: number) => [number, number]][] = [
    [sx, (t) => [-hw + r + t * sx, hh]],
    [arc, (t) => [hw - r + Math.sin((t * Math.PI) / 2) * r, hh - r + Math.cos((t * Math.PI) / 2) * r]],
    [sy, (t) => [hw, hh - r - t * sy]],
    [arc, (t) => [hw - r + Math.cos((t * Math.PI) / 2) * r, -hh + r - Math.sin((t * Math.PI) / 2) * r]],
    [sx, (t) => [hw - r - t * sx, -hh]],
    [arc, (t) => [-hw + r - Math.sin((t * Math.PI) / 2) * r, -hh + r - Math.cos((t * Math.PI) / 2) * r]],
    [sy, (t) => [-hw, -hh + r + t * sy]],
    [arc, (t) => [-hw + r - Math.cos((t * Math.PI) / 2) * r, hh - r + Math.sin((t * Math.PI) / 2) * r]],
  ];
  for (const [length, at] of segments) {
    if (d <= length) return at(d / length);
    d -= length;
  }
  return [0, hh];
}

/** A point on the surface of a box. */
function box(rand: Rand, put: Put, cx: number, y0: number, w: number, h: number, d: number) {
  const areas = [w * h, w * h, d * h, d * h, w * d];
  let pick = rand() * areas.reduce((sum, a) => sum + a, 0);
  let face = 0;
  while (pick > areas[face]) pick -= areas[face++];
  const u = rand() - 0.5;
  const v = rand();
  if (face < 2) put(cx + u * w, y0 + v * h, face === 0 ? d / 2 : -d / 2);
  else if (face < 4) put(cx + (face === 2 ? w / 2 : -w / 2), y0 + v * h, u * d);
  else put(cx + u * w, y0 + h, (v - 0.5) * d);
}

/** A point along a polyline in the XY plane, with a little thickness. */
function polyline(rand: Rand, put: Put, path: number[][], tube: number) {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  let d = rand() * lengths.reduce((sum, l) => sum + l, 0);
  let i = 0;
  while (d > lengths[i] && i < lengths.length - 1) d -= lengths[i++];
  const t = Math.min(1, d / lengths[i]);
  const [ax, ay] = path[i];
  const [bx, by] = path[i + 1];
  put(ax + (bx - ax) * t + (rand() - 0.5) * tube, ay + (by - ay) * t + (rand() - 0.5) * tube, (rand() - 0.5) * tube);
}

/** A point in a four-pointed sparkle (an astroid), puffed up in the middle. */
function sparkle(rand: Rand, put: Put, cx: number, cy: number, s: number) {
  if (rand() < 0.4) {
    const t = rand() * Math.PI * 2;
    put(cx + Math.cos(t) ** 3 * s, cy + Math.sin(t) ** 3 * s, (rand() - 0.5) * 0.04);
    return;
  }
  for (;;) {
    const x = rand() * 2 - 1;
    const y = rand() * 2 - 1;
    const k = Math.abs(x) ** (2 / 3) + Math.abs(y) ** (2 / 3);
    if (k <= 1) {
      put(cx + x * s, cy + y * s, (rand() - 0.5) * (1 - k) * 0.5 * s);
      return;
    }
  }
}

/** N points (x, y, z, all within about ±1) for each shape. */
function makeShape(shape: ParticleShape, n: number, seed: number): Points {
  const out = new Float32Array(n * 3);
  const rand = random(seed);
  let i = 0;
  const put: Put = (x, y, z) => {
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  };
  const share = (fraction: number) => i < n * fraction;

  for (i = 0; i < n; i++) {
    switch (shape) {
      case "sphere": {
        // Fibonacci sphere: an even skin of points.
        const y = 1 - (2 * (i + 0.5)) / n;
        const r = Math.sqrt(1 - y * y);
        const a = i * 2.399963;
        const k = 0.95 + rand() * 0.08;
        put(Math.cos(a) * r * k, y * k, Math.sin(a) * r * k);
        break;
      }
      case "play": {
        // A ring with a play triangle inside: video.
        if (share(0.45)) ring(rand, put, 0.95, 0.08);
        else
          triangle(
            rand,
            put,
            [
              [0.55, 0],
              [-0.32, 0.52],
              [-0.32, -0.52],
            ],
            0.22,
            rand() < 0.45,
          );
        break;
      }
      case "phone": {
        // A phone with a play triangle on its screen: short-form reels.
        if (share(0.5)) {
          const [x, y] = roundedRect(rand, 0.68, 1.3, 0.14);
          put(x, y, rand() < 0.5 ? 0.06 : -0.06);
        } else if (share(0.72)) put((rand() - 0.5) * 0.56, (rand() - 0.5) * 1.12, 0.06);
        else if (share(0.78)) polyline(rand, put, [[-0.1, 0.56], [0.1, 0.56]], 0.03);
        else
          triangle(
            rand,
            put,
            [
              [0.18, 0],
              [-0.11, 0.17],
              [-0.11, -0.17],
            ],
            0.06,
            false,
          );
        break;
      }
      case "orbit": {
        // Three tilted orbits round a small core: motion.
        if (share(0.16)) {
          const u = rand() * 2 - 1;
          const a = rand() * Math.PI * 2;
          const r = 0.2 * Math.cbrt(rand());
          put(Math.sqrt(1 - u * u) * Math.cos(a) * r, u * r, Math.sqrt(1 - u * u) * Math.sin(a) * r);
        } else {
          const k = Math.floor((i / n - 0.16) / 0.28);
          const a = rand() * Math.PI * 2;
          const r = 0.95 + (rand() - 0.5) * 0.05;
          // Circle in XZ, tilted 70° about X, then turned 60° per orbit about Z.
          const x0 = Math.cos(a) * r;
          const z0 = Math.sin(a) * r;
          const tilt = (70 * Math.PI) / 180;
          const y1 = -z0 * Math.sin(tilt);
          const z1 = z0 * Math.cos(tilt);
          const turn = (k * 60 * Math.PI) / 180;
          put(x0 * Math.cos(turn) - y1 * Math.sin(turn), x0 * Math.sin(turn) + y1 * Math.cos(turn), z1);
        }
        break;
      }
      case "chart": {
        // Rising bars with an arrow: results.
        if (share(0.7)) {
          const bar = Math.floor(rand() * 4);
          const heights = [0.45, 0.75, 1.05, 1.4];
          box(rand, put, -0.66 + bar * 0.44, -0.85, 0.3, heights[bar], 0.3);
        } else {
          polyline(
            rand,
            put,
            [
              [-0.9, -0.35],
              [-0.38, 0.08],
              [0.02, -0.12],
              [0.74, 0.66],
              [0.5, 0.64],
              [0.74, 0.66],
              [0.74, 0.42],
            ],
            0.05,
          );
        }
        break;
      }
      case "rgb": {
        // Three overlapping colour discs: grading.
        const k = i % 3;
        const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
        const cx = Math.cos(a) * 0.36;
        const cy = Math.sin(a) * 0.36 - 0.04;
        if (rand() < 0.5) ring(rand, put, 0.55, 0.05, cx, cy);
        else {
          const r = 0.55 * Math.sqrt(rand());
          const b = rand() * Math.PI * 2;
          put(cx + Math.cos(b) * r, cy + Math.sin(b) * r, (rand() - 0.5) * 0.12);
        }
        break;
      }
      case "sparkles": {
        // One large and two small sparkles: AI.
        if (share(0.7)) sparkle(rand, put, -0.14, -0.06, 0.8);
        else if (share(0.86)) sparkle(rand, put, 0.62, 0.56, 0.3);
        else sparkle(rand, put, 0.6, -0.62, 0.22);
        break;
      }
    }
  }
  return out;
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Opacity steps for depth: far particles dim, near ones bright. */
const BUCKETS = 5;

type ParticleFieldProps = {
  shapes: ParticleShape[];
  /** 0 = shapes[0], 1 = shapes[1] … fractions morph between neighbours. */
  morph: MotionValue<number>;
  reducedMotion: boolean;
  className?: string;
};

export function ParticleField({ shapes, morph, reducedMotion, className }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shapesKey = shapes.join(",");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const small = window.matchMedia("(max-width: 64rem)").matches;
    const count = small ? 700 : 1300;
    const list = shapesKey.split(",") as ParticleShape[];
    const sets = list.map((shape, index) => makeShape(shape, count, 1000 + index * 7919));

    // Per-particle stagger and drift direction for the morph.
    const rand = random(42);
    const delay = new Float32Array(count);
    const drift = new Float32Array(count * 3);
    const glint = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      delay[i] = rand() * 0.35;
      const u = rand() * 2 - 1;
      const a = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      drift[i * 3] = s * Math.cos(a);
      drift[i * 3 + 1] = u;
      drift[i * 3 + 2] = s * Math.sin(a);
      glint[i] = rand() < 0.03 ? 1 : 0;
    }

    const px = new Float32Array(count);
    const py = new Float32Array(count);
    const size = new Float32Array(count);
    const bucket = new Uint8Array(count);
    const order = new Uint16Array(count);
    const starts = new Uint16Array(BUCKETS + 1);
    const colours = Array.from({ length: BUCKETS }, (_, b) => {
      const a = 0.18 + (0.82 * (b + 1)) / BUCKETS;
      return `rgba(178, 255, 226, ${a.toFixed(3)})`;
    });

    let width = 0;
    let height = 0;
    let dpr = 1;
    const resize = () => {
      // Soft glowing dots don't need retina sharpness: 1× keeps the canvas a quarter of the pixels at 2×.
      dpr = 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };
    resize();

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = clamp01((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = clamp01((event.clientY - rect.top) / rect.height) * 2 - 1;
    };

    const draw = (time: number) => {
      const last = list.length - 1;
      const raw = Math.min(last, Math.max(0, morph.get()));
      const value = reducedMotion ? Math.round(raw) : raw;
      const from = Math.floor(value);
      const to = Math.min(from + 1, last);
      const t = value - from;
      const A = sets[from];
      const B = sets[to];

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const seconds = time / 1000;
      const yaw = reducedMotion ? 0.35 : Math.sin(seconds * 0.35) * 0.55 + pointer.x * 0.3;
      const pitch = reducedMotion ? -0.15 : -0.12 + Math.sin(seconds * 0.27) * 0.12 + pointer.y * 0.18;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      const w = canvas.width;
      const h = canvas.height;
      const scale = Math.min(w, h) * 0.38;
      const ox = w / 2;
      const oy = h / 2;
      const camera = 3.4;

      for (let i = 0; i < count; i++) {
        const j = i * 3;
        const k = easeInOutCubic(clamp01((t - delay[i]) / 0.65));
        const spread = Math.sin(Math.PI * k) * 0.32;
        let x = A[j] + (B[j] - A[j]) * k + drift[j] * spread;
        let y = A[j + 1] + (B[j + 1] - A[j + 1]) * k + drift[j + 1] * spread;
        let z = A[j + 2] + (B[j + 2] - A[j + 2]) * k + drift[j + 2] * spread;
        // Yaw about Y, then pitch about X.
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y1 = y * cp - z1 * sp;
        z = y * sp + z1 * cp;
        x = x1;
        y = y1;
        const p = camera / (camera - z);
        px[i] = ox + x * scale * p;
        py[i] = oy - y * scale * p;
        const depth = clamp01((z + 1.1) / 2.2);
        bucket[i] = Math.min(BUCKETS - 1, Math.floor(depth * BUCKETS));
        size[i] = (glint[i] ? 2.6 : 0.8 + depth * 1.4) * dpr;
      }

      // Group particles by brightness (counting sort), so each colour is set once.
      starts.fill(0);
      for (let i = 0; i < count; i++) starts[bucket[i] + 1]++;
      for (let b = 0; b < BUCKETS; b++) starts[b + 1] += starts[b];
      const next = starts.slice(0, BUCKETS);
      for (let i = 0; i < count; i++) order[next[bucket[i]]++] = i;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      // One path per brightness: 5 fills a frame instead of one per particle. Dots within a
      // bucket no longer add up where they overlap; between buckets they still do.
      for (let b = 0; b < BUCKETS; b++) {
        ctx.fillStyle = colours[b];
        ctx.beginPath();
        for (let n = starts[b]; n < starts[b + 1]; n++) {
          const i = order[n];
          const s = size[i];
          ctx.rect(px[i] - s / 2, py[i] - s / 2, s, s);
        }
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    let frame = 0;
    let visible = false;
    const loop = (time: number) => {
      draw(time);
      frame = visible && !reducedMotion ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!frame && visible) frame = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      start();
    });
    observer.observe(canvas);
    const onVisibility = () => {
      visible = document.visibilityState === "visible" && canvas.getBoundingClientRect().bottom > 0;
      start();
    };
    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    resizeObserver.observe(canvas);
    // Under reduced motion the loop doesn't run: redraw when the scroll changes the shape.
    const offMorph = reducedMotion ? morph.on("change", () => draw(performance.now())) : undefined;
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      offMorph?.();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [shapesKey, morph, reducedMotion]);

  return <canvas ref={canvasRef} aria-hidden className={cn("block size-full", className)} />;
}
