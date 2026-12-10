import type { DesignPoster, Placeholder } from "./types";

/**
 * Poster cards for the curved 3D carousel (SPEC §3b).
 * The reel's ring holds 10 cards (36° apart). Replace each placeholder with
 * Reyan's poster: a portrait (~4:5) image in /public/images/designs/, then
 * remove `placeholder`. Placeholders render as empty bordered cards.
 * (Reyan's Drive folder has videos only, no posters yet.)
 */

const placeholderPoster = (n: number): Placeholder<DesignPoster> => ({
  placeholder: true,
  id: `design-${n.toString().padStart(2, "0")}`,
  title: `Poster ${n.toString().padStart(2, "0")}`,
  image: {
    src: `/images/designs/poster-${n.toString().padStart(2, "0")}.jpg`,
    alt: `Poster design ${n}`,
    width: 1080,
    height: 1350,
  },
});

export const designs: Placeholder<DesignPoster>[] = Array.from({ length: 10 }, (_, i) =>
  placeholderPoster(i + 1),
);
