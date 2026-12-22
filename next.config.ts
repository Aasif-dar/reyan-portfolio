import type { NextConfig } from "next";

// Only this Cloudinary account's files go through the image optimiser.
const cloudinary = process.env.CLOUDINARY_CLOUD_NAME?.trim();

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Video posters load by URL from the video hosts. Videos never live in the repo.
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "i.vimeocdn.com" },
      // Google Drive's still of each shared video (see hostPosterUrl).
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/d/**" },
      // Frames of videos stored on Cloudinary (see hostPosterUrl).
      { protocol: "https", hostname: "res.cloudinary.com", pathname: cloudinary ? `/${cloudinary}/**` : "/**" },
    ],
    // Photos in /public and images uploaded in /admin (served from MongoDB).
    localPatterns: [
      { pathname: "/images/**", search: "" },
      { pathname: "/api/media/**", search: "" },
    ],
    qualities: [75],
    // Drive stills don't change; keep optimised copies for a month.
    minimumCacheTTL: 2678400,
  },
  partialPrefetching: true,
  experimental: {
    // Admin uploads (posters, renders) go through Server Actions; 15 MB per image plus form overhead.
    serverActions: { bodySizeLimit: "25mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
