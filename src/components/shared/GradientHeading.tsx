import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * The reel's condensed display type (SPEC §1.2, §1.4): Anton compressed
 * horizontally, filled with one of the sampled gradients. The text stays real
 * (selectable, readable by screen readers); only the paint is a gradient.
 *
 * - "hero":    PORTFOLIO. Vertical mint → near-black fade with a halftone dot screen.
 * - "hero-sm": NAME and VISUAL DESIGNER. Brighter vertical fade with a halftone screen.
 * - "sheen":   section and CTA titles. Base green with a leaning shine band.
 *              Add `animate-sheen` to sweep it in; set `[--sheen-pos:37%]` to
 *              park the band at about 63% of the word (READY / TO).
 *
 * Font size comes from the caller, normally a `--fs-*` stage token,
 * e.g. `text-(length:--fs-designs)`.
 *
 * The paint utilities are named `ink-*`, not `text-*`: the class merger would
 * treat `text-hero` and `text-bevel` as two text colours and drop one.
 */

type Variant = "hero" | "hero-sm" | "sheen";

const variantClass: Record<Variant, string> = {
  hero: "ink-hero",
  "hero-sm": "ink-hero-sm",
  sheen: "ink-sheen",
};

const originClass = {
  left: "origin-left",
  center: "origin-center",
  right: "origin-right",
} as const;

type GradientHeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  as?: "h1" | "h2" | "h3" | "p" | "span";
  variant?: Variant;
  /** Thin light rim along the letter edges (on in every reel headline). */
  bevel?: boolean;
  /** Anchor point of the horizontal squeeze. Match the element's alignment. */
  origin?: keyof typeof originClass;
  /**
   * Horizontal scale of the glyphs. The reel's designer set each word slightly
   * differently (0.59–0.73, measured per word); defaults to 0.63.
   */
  squeeze?: number;
};

export function GradientHeading({
  as: Tag = "h2",
  variant = "sheen",
  bevel = true,
  origin = "left",
  squeeze,
  className,
  style,
  ...props
}: GradientHeadingProps) {
  return (
    <Tag
      className={cn(
        "display-squeeze",
        variantClass[variant],
        bevel && "ink-bevel",
        originClass[origin],
        className,
      )}
      style={squeeze ? ({ ...style, "--display-squeeze": squeeze } as CSSProperties) : style}
      {...props}
    />
  );
}
