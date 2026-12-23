import type { VideoItem } from "./types";

/**
 * Vertical (9:16) edits, in the order they appear on the site:
 * - the first 10 turn in the FEATURED ring (3D carousel),
 * - the next 4 play in the REELS EDITS scene, next to a "view all" card,
 * - all of them are listed on /reels.
 * Reorder the list to change what appears where.
 *
 * Sources: unlisted YouTube Shorts (they must be Unlisted, not Private) and
 * MP4s on Cloudinary, re-encoded for the web (1080×1920, H.264, ≤5 Mbps).
 * Not Google Drive: it stops serving a file after its daily download quota.
 */

/** `path`: the part after /video/upload/ in the Cloudinary link. */
const cloudinary = (path: string, title: string): VideoItem => ({
  id: `reel-${path.replace(/^.*\/|\.mp4$/g, "")}`,
  title,
  aspect: "9:16",
  source: { kind: "mp4", url: `https://res.cloudinary.com/fvenemvg/video/upload/${path}` },
});

const youtube = (id: string, title: string): VideoItem => ({
  id: `reel-yt-${id}`,
  title,
  aspect: "9:16",
  source: { kind: "youtube", id },
});

export const reels: VideoItem[] = [
  youtube("Cl0NqjTBYUQ", "Chinar Trailer"),
  youtube("tP0Z8jRAxxU", "Namda"),
  youtube("MRFztScAp78", "Mango AI Reviews"),
  youtube("IXtWGSa_cek", "Chinar"),
  youtube("szJM36Si1Os", "Oasis Ascend, Digital Marketing Ad"),
  youtube("zJlv9qS9soU", "Dr Junaid, Liposuction"),
  cloudinary("v1798003199/reyan-portfolio/reels/fertigyn.mp4", "Fertigyn"),
  cloudinary("v1798003206/reyan-portfolio/reels/jamkash-service-on-wheels.mp4", "Jamkash, Service on Wheels"),
  cloudinary("v1798003219/reyan-portfolio/reels/kangri.mp4", "Kangri"),
  cloudinary("v1798003225/reyan-portfolio/reels/mango-ai-replies.mp4", "Mango AI Replies"),
  cloudinary("v1798003231/reyan-portfolio/reels/mango-business-score.mp4", "Mango Business Score"),
  cloudinary("v1798003236/reyan-portfolio/reels/mango-review-filtering.mp4", "Mango Review Filtering"),
  cloudinary("v1798003253/reyan-portfolio/reels/muneer-clocks.mp4", "Muneer Clocks"),
  cloudinary("v1798003262/reyan-portfolio/reels/oasis-ascend-website.mp4", "Oasis Ascend Website"),
  cloudinary("v1798003270/reyan-portfolio/reels/perfect-vision.mp4", "Perfect Vision"),
  cloudinary("v1798003288/reyan-portfolio/reels/trial-edit.mp4", "Trial Edit"),
  cloudinary("v1798003326/reyan-portfolio/reels/sika.mp4", "Sika"),
  cloudinary("v1798003343/reyan-portfolio/reels/zuhoor.mp4", "Zuhoor"),
];

/** The 10 reels on the FEATURED ring. */
export const featuredReels = reels.slice(0, 10);

/** The 4 reels playing in the REELS EDITS scene. */
export const sceneReels = reels.slice(10, 14);
