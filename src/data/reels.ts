import type { VideoItem } from "./types";

/**
 * Vertical (9:16) edits, in the order they appear on the site:
 * - the first 10 turn in the FEATURED ring (3D carousel),
 * - the next 4 play in the REELS EDITS scene, next to a "view all" card,
 * - all of them are listed on /reels.
 * Reorder the list to change what appears where.
 *
 * Sources: unlisted YouTube Shorts (moving over as they're uploaded), and
 * Reyan's shared Drive folder for the rest
 * https://drive.google.com/drive/folders/1o4vTTDN-c7OMQp0yI1qv4QhrowbYXk84
 * Drive files must stay shared as "Anyone with the link"; the site streams
 * them through app/api/video. YouTube videos must be Unlisted, not Private.
 */

const drive = (id: string, title: string): VideoItem => ({
  id: `reel-${id}`,
  title,
  aspect: "9:16",
  source: { kind: "drive", id },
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
  drive("1Odyr05MGbH_CR2qreqbrTM3EXLiSDbC-", "Fertigyn"),
  drive("1Zl2klPJkKCUpJqUq5NzvmKIMdOu0m-y5", "Jamkash, Service on Wheels"),
  drive("1dhGwA-xgoj4iLZ-Q6wd-pcFS1u229s4W", "Kangri"),
  drive("1RHEAoMvxvU41isczAMPhR2y22UOnJTiz", "Mango AI Replies"),
  drive("1SOQ3RVI1YMQh3T86ygvwu9fj7e9iISEb", "Mango Business Score"),
  drive("12luUusV1_Fr-N152sJX_JBP0zg-S6lJo", "Mango Review Filtering"),
  drive("1PlnWE_mY2mIsv_O1AqoRumKN7a3ggbbK", "Muneer Clocks"),
  drive("1IiZ2qmwYUgev17I77IzT5dbAjhJWDTlK", "Oasis Ascend Website"),
  drive("1WMal18_mZ1DCS90Jb01Vf1g9P3mLG0Md", "Perfect Vision"),
  drive("1YJtWNVp6hOndUucMzNXOergs3ctg3eHW", "Trial Edit"),
  drive("1TAIP_pMOFyD3JAItcZntQp3-F_9IjXLw", "Sika"),
  drive("1oYYlY1fNCaUYghqllvwcyEC5vIJfKjKf", "Zuhoor"),
];

/** The 10 reels on the FEATURED ring. */
export const featuredReels = reels.slice(0, 10);

/** The 4 reels playing in the REELS EDITS scene. */
export const sceneReels = reels.slice(10, 14);
