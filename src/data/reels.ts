import type { VideoItem } from "./types";

/**
 * Vertical (9:16) edits for the "REELS EDITS" scene (SPEC §4).
 *
 * The reel shows three, so the scene plays the FIRST THREE below. Reorder the
 * list to change which ones appear. The rest stay here as Reyan's catalogue.
 *
 * Source: Reyan's shared Drive folder
 * https://drive.google.com/drive/folders/1o4vTTDN-c7OMQp0yI1qv4QhrowbYXk84
 * Each file must stay shared as "Anyone with the link".
 */

const drive = (id: string, title: string): VideoItem => ({
  id: `reel-${id}`,
  title,
  aspect: "9:16",
  source: { kind: "drive", id },
});

export const reels: VideoItem[] = [
  // Shown in the scene, left to right.
  drive("1UVPkAB7RPf9Yn2gm1JTz7DeHz_ljioGW", "Chinar Trailer"),
  drive("17pIwoHvOUZAqwTIC-QSnQNvHMScXb5of", "Namda"),
  drive("1moRh4NF9_j2tev1w61KAfpQZZLt8qRbG", "Mango AI Reviews"),

  // Catalogue.
  drive("1Uusij5vZJ7u4wM3bAvO_pO6I1UiibX0t", "Chinar"),
  drive("1-5pfUUxcVSG67MHy3yd-hNKZe-kM5OuE", "Oasis Ascend, Digital Marketing Ad"),
  drive("1UWLK5Plr1NksKtzyQmaYRuyoekE1hr-Q", "Dr Junaid, Liposuction"),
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

/** The three reels the scene shows (SPEC §4). */
export const featuredReels = reels.slice(0, 3);
