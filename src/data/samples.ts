import type { ImageAsset, ModelWork, Poster } from "./types";
import { BLURS } from "./blurs";

/**
 * Built-in content for the Graphic Design and 3D Modelling sections: the
 * database starts with it, and the site falls back to it if MongoDB is down.
 * Edit the live versions at /admin.
 *
 * - Posters: Reyan's own, hosted on Cloudinary.
 * - 3D pieces: CC0 Blender models from Poly Haven (polyhaven.com) by Rajil
 *   Jose Macatangay, Rico Cilliers, Riley Queen, Yann Kervran, James Ray Cock
 *   and Nicolò Zubbini. Their Cycles renders were placed in a studio frame
 *   in public/images/models. These aren't Reyan's own models.
 */

/** Reyan's posters on Cloudinary (1600×2000), the same six the database starts with. */
const poster = (n: number, title: string, client: string, src: string, blur: string): Poster => ({
  id: `poster-${n}`,
  title,
  client,
  image: { src, alt: `${title} poster for ${client}`, width: 1600, height: 2000, blur },
});

export const samplePosters: Poster[] = [
  poster(1, "Har Mausam Ke Liye Taiyaar", "Cemtac Cements",
    "https://res.cloudinary.com/fvenemvg/image/upload/v1797958693/reyan-portfolio/posters/cemtac-har-mausam.jpg",
    "data:image/webp;base64,UklGRroAAABXRUJQVlA4IK4AAACQBACdASoQABQAPrVInkmnJCKhMAgA4BaJZQC06Yvq1OdrDzCoV8786/OnWUAA/uyVlfUF1a/KuVQLPvOiD88BxgLcd78QW/sPJorpmmdPWM69KD5YQH7w0tKwE9mzxD4v79sJVu64m8acqOCQFAOgXtEIfHVxAHBRBZkfKBcYUb1lDyafvfH+mKyIq17TqgEibeLVb/vOxqZuOY11J6XxR89sLPR1RVMGg7aQAAA="),
  poster(2, "Opulence Defined", "Handa Bangles",
    "https://res.cloudinary.com/fvenemvg/image/upload/v1797958696/reyan-portfolio/posters/handa-opulence.jpg",
    "data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAACQBACdASoQABQAPrVInkmnJCKhMAgA4BaJbACdLwDs/y7AGrKXEhAtkOmMsMAA/vRHSOckRQiQszDd22jUQaRz7SXHqfxCoFQXqDQ9GtGnnVNC5BDNnHTclFVBOs2eCpaQ8PvyeXJL9XU8xmWIIR/QCxXGOlQA"),
  poster(3, "Rooted in Heritage", "Miraas",
    "https://res.cloudinary.com/fvenemvg/image/upload/v1797958697/reyan-portfolio/posters/miraas-heritage.jpg",
    "data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAAAQBACdASoQABQAPrVInkmnJCKhMAgA4BaJQBOmUI7k0ABT+BFC2WwTvAD+81vadEPHX3N0WgwRIpHvq/w2tARTlmY5/YRNvK/M8iffESduezJcmP2Zrl9NbZsX+7VlF66eaWfunu0j9MDEVYCOtnO76BMMDD3u63LMI6bc55xiRJforawQAAAA"),
  poster(4, "Crafted Collection", "Premium prayer mats",
    "https://res.cloudinary.com/fvenemvg/image/upload/v1797958694/reyan-portfolio/posters/crafted-collection.jpg",
    "data:image/webp;base64,UklGRqgAAABXRUJQVlA4IJwAAACwBACdASoQABQAPrVInkmnJCKhMAgA4BaJYgC1CKngtRedgP8ZFLcOJq9HjoQAAP70fVKxgNuOZb5eibEpR6DRjZq0v+6dz0Tht98UvU+RpdEi0F71ye0FZdQIJQr/Lc/pHZybhXcN//Ca2Or7WHGM+jR74qnaxKEH+fvmb9ObWSyDP48z8JztoSn/FPXpyPjfZR+9WqyjJ/OhAAA="),
  poster(5, "The Legacy Within", "Shahjee Emporium",
    "https://res.cloudinary.com/fvenemvg/image/upload/v1797958698/reyan-portfolio/posters/shahjee-legacy.jpg",
    "data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAADQAwCdASoQABQAPrVInkmnJCKhMAgA4BaJZQAAYcGnBRuAhqTJ9AAA/u7vvZOT/sbXSfIHFDRs4WZ4hwPU5oSFw6vHQ9xuX3UQI579X1gBGf52zFEsdMQdixJSfAYadUNPZAyln0wqzcGJhuTojX/cZP6tu0P4a85Lg8Ze+n0VprjD3erixMO0JxKAQg3qoMjg+cViAAA="),
  poster(6, "The Art of Indulgence", "Deli France",
    "https://res.cloudinary.com/fvenemvg/image/upload/v1797958695/reyan-portfolio/posters/deli-france-brownie.jpg",
    "data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAAAwBACdASoQABQAPrVInkmnJCKhMAgA4BaJZQCdACHhh4nX/9DuWlw85IAA/vOYYLsVJEzsA+JTzQaEvZZ1aEcNLa+yWEW/HGAQ1izNTbMPP//+Bdg/Cw3D2zaBp1ZkYXx3XM/rTjAmXiGKSrXxVvfit//xQPXxdF26d5PAe9EI7s58MyB6YAAA"),
];

/** A 1600×1000 studio frame in public/images/models: the final render or the clay/wireframe pass. */
const render = (file: string, alt: string): ImageAsset => ({
  src: `/images/models/${file}.jpg`,
  alt,
  width: 1600,
  height: 1000,
  blur: BLURS[`/images/models/${file}.jpg`],
});

const piece = (n: number, title: string, file: string, subject: string, tris: string, description: string): ModelWork => ({
  id: `sample-model-${n}`,
  title,
  tools: `Blender · Cycles · ${tris} tris`,
  description,
  renders: [
    render(`${file}-render`, `${subject}, final Cycles render`),
    render(`${file}-clay`, `${subject}, clay render with wireframe`),
  ],
});

export const sampleModels: ModelWork[] = [
  piece(1, "Rangefinder", "camera", "Vintage rangefinder camera with a leather strap", "27K",
    "A worn 1950s rangefinder built as a hero prop for a product film: engraved top plate, scuffed leatherette and a lens with real glass refraction."),
  piece(2, "Marble Study", "bust", "Renaissance-style marble bust on a round plinth", "17K",
    "A sculpted marble bust with subsurface scattering, fine veining and soft weathering, lit with a single key for a title sequence."),
  piece(3, "Endgame", "chess", "Marble chess set on a high-gloss board", "77K",
    "A full chess set modelled piece by piece, with polished marble shaders and a bevelled board, made for a slow-motion opener."),
  piece(4, "Twin Bell", "clock", "Retro aqua twin-bell alarm clock", "13K",
    "A rigged bedside alarm clock with animatable hands and bells, used as a looping countdown in a launch teaser."),
  piece(5, "The Pinnace", "ship", "Wooden colonial pinnace with full rigging and sails", "184K",
    "A rigged sailing ship with cloth sails and weathered planking, built for a moody maritime title card."),
];
