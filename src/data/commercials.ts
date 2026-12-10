import type { VideoItem } from "./types";

/**
 * Landscape (16:9) edits for the "COMMERCIAL EDITING" scene (SPEC §5). The reel
 * shows two, left to right. These are the two landscape videos in Reyan's
 * shared Drive folder, which must stay shared as "Anyone with the link".
 */

export const commercials: VideoItem[] = [
  {
    id: "commercial-huzaif-showreel",
    title: "Huzaif Showreel",
    aspect: "16:9",
    source: { kind: "drive", id: "1jvI5F8TIK4Q-FVRcIeWjpHME_ccPlux9" },
  },
  {
    id: "commercial-wedding-invitation",
    title: "Wedding Invitation",
    aspect: "16:9",
    source: { kind: "drive", id: "16nmpOUsgt2MKGkh-L2fe7JFkvbC0gOAy" },
  },
];
