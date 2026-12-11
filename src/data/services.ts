/**
 * What Reyan offers, from his CV (skills, software and experience). Each
 * service has a particle shape that the Services section morphs into while
 * its card is active.
 */

export type ServiceShape = "play" | "phone" | "orbit" | "chart" | "rgb" | "sparkles";

/** Software badges shown on a card: Premiere Pro, After Effects, Photoshop, Figma, AI tools. */
export type Tool = "Pr" | "Ae" | "Ps" | "Fg" | "AI";

export type Service = {
  id: string;
  title: string;
  summary: string;
  includes: string[];
  tools: Tool[];
  shape: ServiceShape;
};

export const TOOL_NAMES: Record<Tool, string> = {
  Pr: "Premiere Pro",
  Ae: "After Effects",
  Ps: "Photoshop",
  Fg: "Figma",
  AI: "AI generation tools",
};

export const services: Service[] = [
  {
    id: "video-editing",
    title: "Video Editing",
    summary: "Cuts, pacing, transitions and sound design that keep viewers watching to the last frame.",
    includes: ["Story-led cuts and pacing", "Sound design and music", "Transitions", "Subtitles and captions"],
    tools: ["Pr", "Ae"],
    shape: "play",
  },
  {
    id: "short-form",
    title: "Short-Form Reels",
    summary: "Scroll-stopping reels for Instagram, TikTok and YouTube Shorts, built around a strong hook.",
    includes: ["Hook-first edits", "Kinetic captions", "Trend formats", "Fast revisions"],
    tools: ["Pr", "Ae", "Ps"],
    shape: "phone",
  },
  {
    id: "motion-graphics",
    title: "Motion Graphics",
    summary: "Designed in Figma, animated in After Effects: boring data turned into visuals that grab attention.",
    includes: ["Kinetic typography", "Data visuals", "Logo animation", "Explainer graphics"],
    tools: ["Ae", "Fg", "Ps"],
    shape: "orbit",
  },
  {
    id: "commercial",
    title: "Commercial Ads",
    summary: "Ads and brand films that build interest and turn viewers into sales calls.",
    includes: ["Product and brand ads", "Showreels", "Event films", "Campaign cut-downs"],
    tools: ["Pr", "Ae"],
    shape: "chart",
  },
  {
    id: "colour-grading",
    title: "Colour Grading",
    summary: "Correction and grading for a consistent, cinematic look across every shot.",
    includes: ["Colour correction", "Cinematic looks", "Skin-tone balance", "Shot matching"],
    tools: ["Pr", "Ae"],
    shape: "rgb",
  },
  {
    id: "ai-enhancement",
    title: "AI Enhancement",
    summary: "AI generation and enhancement to upscale, clean up and extend footage and stills.",
    includes: ["AI image and video generation", "Upscaling", "Clean-up and retouching", "Background extension"],
    tools: ["AI", "Ps"],
    shape: "sparkles",
  },
];
