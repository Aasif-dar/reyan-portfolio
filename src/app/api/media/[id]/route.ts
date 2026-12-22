import { Readable } from "node:stream";
import { ObjectId } from "mongodb";
import { getMedia, hasDb } from "@/lib/db";

/** GET /api/media/:id serves an image uploaded in /admin (stored in GridFS). Files never change, so cache forever. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasDb() || !/^[a-f\d]{24}$/i.test(id)) return new Response("Not found", { status: 404 });

  try {
    const media = await getMedia();
    const _id = new ObjectId(id);
    const file = await media.find({ _id }).limit(1).next();
    if (!file) return new Response("Not found", { status: 404 });

    const stream = media.openDownloadStream(_id);
    return new Response(Readable.toWeb(stream) as ReadableStream, {
      headers: {
        "content-type": String(file.metadata?.contentType ?? "application/octet-stream"),
        "content-length": String(file.length),
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[media]", error);
    return new Response("Media unavailable", { status: 502 });
  }
}
