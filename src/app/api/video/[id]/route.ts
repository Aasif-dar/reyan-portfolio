import { getContent } from "@/lib/content";
import type { VideoSource } from "@/data/types";

/**
 * GET /api/video/:id streams one of Reyan's videos from Google Drive.
 *
 * Drive refuses to serve its files to a <video> element on another site (any
 * cross-site request gets 403), so the site fetches the file server-side and
 * passes it on. Byte ranges are forwarded both ways, so playback starts before
 * the whole file has arrived and seeking works.
 *
 * Only the Drive ids of videos on the site (managed at /admin) can be
 * requested: this is not an open proxy.
 */

async function driveIds() {
  const { reels, commercials, models } = await getContent();
  const sources: (VideoSource | undefined)[] = [
    ...reels.map((v) => v.source),
    ...commercials.map((v) => v.source),
    ...models.map((m) => m.turntable),
  ];
  return new Set(sources.flatMap((s) => (s?.kind === "drive" ? [s.id] : [])));
}

/** Upstream headers the browser needs for range playback. */
const FORWARDED = ["content-type", "content-length", "content-range", "last-modified", "etag"];

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await driveIds()).has(id)) return new Response("Not found", { status: 404 });

  const range = request.headers.get("range");
  let upstream: Response;
  try {
    upstream = await fetch(
      `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`,
      {
        headers: range ? { range } : undefined,
        cache: "no-store",
        // Stop downloading from Drive when the viewer stops watching.
        signal: request.signal,
      },
    );
  } catch {
    return new Response("Video unavailable", { status: 502 });
  }

  // When a file isn't shared publicly, or Drive's download quota is hit, Drive
  // answers with an HTML page instead of the video.
  const type = upstream.headers.get("content-type") ?? "";
  if (!upstream.ok || !upstream.body || !type.startsWith("video/")) {
    await upstream.body?.cancel();
    return new Response("Video unavailable", { status: upstream.status === 404 ? 404 : 502 });
  }

  const headers = new Headers({
    "accept-ranges": "bytes",
    // Browsers may reuse ranges they already have; shared caches keep a day.
    "cache-control": "public, max-age=3600, s-maxage=86400",
  });
  for (const name of FORWARDED) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }

  return new Response(upstream.body, { status: upstream.status, headers });
}
