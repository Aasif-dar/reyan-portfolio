/**
 * Shared content types for src/data.
 *
 * Videos are referenced by URL only (Google Drive, YouTube, Vimeo or a hosted
 * MP4). They are never stored in the repo.
 */

export type ImageAsset = {
  /** Path under /public (e.g. "/images/hero-cutout.png") or an allowed remote URL. */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Tiny blurred preview (a data: URL) shown while the image loads. */
  blur?: string;
};

export type VideoSource =
  /** A file shared as "Anyone with the link" in Google Drive. The id is the part after /d/ in its link. */
  | { kind: "drive"; id: string }
  | { kind: "youtube"; id: string }
  | { kind: "vimeo"; id: string }
  | { kind: "mp4"; url: string };

export type VideoAspect = "9:16" | "16:9";

export type VideoItem = {
  id: string;
  title: string;
  /** Short client or brand line, used for the accessible name and the modal. */
  client?: string;
  source: VideoSource;
  aspect: VideoAspect;
  /** Still shown before playback. Optional: Drive and YouTube provide one. */
  poster?: ImageAsset;
  /** Reels: shown on the FEATURED ring. Commercials: shown first in the scene. */
  featured?: boolean;
};

export type Client = {
  id: string;
  name: string;
  /** e.g. "Automotive". */
  industry?: string;
  /** What Reyan made for them, e.g. "Launch reels and dealership ads". */
  work?: string;
  logo?: ImageAsset;
};

export type Poster = {
  id: string;
  title: string;
  client?: string;
  image: ImageAsset;
};

/** A 3D modelling / render piece. */
export type ModelWork = {
  id: string;
  title: string;
  /** e.g. "Blender · Cycles". */
  tools?: string;
  description?: string;
  /** First one is the cover. */
  renders: ImageAsset[];
  /** Optional turntable video, by link like the reels. */
  turntable?: VideoSource;
};

/** Everything the admin manages. Lists are in display order. */
export type Content = {
  reels: VideoItem[];
  commercials: VideoItem[];
  clients: Client[];
  posters: Poster[];
  models: ModelWork[];
};

/** Marks content that still has to be supplied by the client. */
export type Placeholder<T> = T & { placeholder?: true };
