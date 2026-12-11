import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // Video posters load by URL from the video hosts. Videos never live in the repo.
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "i.vimeocdn.com" },
      // Google Drive's still of each shared video (see hostPosterUrl).
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/d/**" },
    ],
    qualities: [75],
    // Drive stills don't change; keep optimised copies for a month.
    minimumCacheTTL: 2678400,
  },
  partialPrefetching: true,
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
