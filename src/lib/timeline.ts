/**
 * The opening of the site plays the reel (reference/SPEC.md) as a
 * scroll-driven film.
 *
 * The page scrolls through five "stops", one viewport apart. At a stop a scene
 * is at rest, exactly as in the reel's settled frame. Between two stops the
 * reel's scene change plays, scrubbed by the scroll position. Each scene's own
 * build (fades, the shine sweep) plays in time, with the reel's timings, the
 * first time the scene is reached. Scrolling settles on the nearest stop (see
 * Film). After the last stop the page scrolls on normally into Services,
 * Experience and the closing CTA.
 */

export const STOP = {
  hero: 0,
  featured: 1, // FEATURED title, the reel ring peeking at the top
  carousel: 2, // camera has panned to the 3D reel ring
  reels: 3,
  commercial: 4,
} as const;

export const LAST_STOP = STOP.commercial;

/** Anchor targets for in-page links, with the stops they cover. */
export const ANCHORS = [
  { id: "home", from: STOP.hero, to: STOP.hero },
  { id: "featured", from: STOP.featured, to: STOP.carousel },
  { id: "reels", from: STOP.reels, to: STOP.reels },
  { id: "commercial", from: STOP.commercial, to: STOP.commercial },
] as const;

/**
 * FEATURED camera pan, as a fraction of the frame height. At the title stop
 * the ring's lowest card edge sits at 14–17% H (f_028–f_033), and at rest it
 * sits at 89.3% H, so the camera travels ≈ 73% H.
 */
export const FEATURED_PAN = 0.73;

/** How close (in stops) the scroll must come to a stop to count as arrived. */
export const ARRIVE_DISTANCE = 0.12;

type Bezier = [number, number, number, number];

/** The reel's curves (SPEC §1.5), as framer-motion cubic-bezier tuples. */
export const EASE = {
  outExpo: [0.16, 1, 0.3, 1] as Bezier,
  outCubic: [0.33, 1, 0.68, 1] as Bezier,
  inOutQuart: [0.76, 0, 0.24, 1] as Bezier,
  outBack: [0.34, 1.56, 0.64, 1] as Bezier,
};

/** in-out-quart as a plain function, for Lenis' scrollTo. */
export function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Progress (0–1) through the transition that starts at stop `from`. */
export function leg(u: number, from: number): number {
  return clamp01(u - from);
}

/** Distance (in stops) from `u` to the range of stops [from, to]. */
export function distanceToStops(u: number, from: number, to = from): number {
  if (u < from) return from - u;
  if (u > to) return u - to;
  return 0;
}
