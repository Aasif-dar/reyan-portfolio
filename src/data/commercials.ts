import type { VideoItem } from "./types";

/**
 * Landscape (16:9) edits. The COMMERCIAL EDITING scene plays the first two,
 * next to a "view all" card; /commercial lists them all. Hosted as unlisted
 * YouTube videos. Add more here (or at /admin) and they appear on /commercial.
 */

export const commercials: VideoItem[] = [
  {
    id: "commercial-huzaif-showreel",
    title: "Huzaif Showreel",
    aspect: "16:9",
    source: { kind: "youtube", id: "lcObYh6M87Y" },
  },
  {
    id: "commercial-wedding-invitation",
    title: "Wedding Invitation",
    aspect: "16:9",
    source: { kind: "youtube", id: "gSRKVo3lHko" },
  },
];
