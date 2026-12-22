import "server-only";
import { GridFSBucket, MongoClient, type Db } from "mongodb";

/**
 * MongoDB connection, shared across requests (and across hot reloads in dev).
 * Configure with MONGODB_URI (and optionally MONGODB_DB) in .env.local.
 * Without MONGODB_URI the site runs on the static data in src/data.
 */

const globalForDb = globalThis as unknown as { mongo?: Promise<MongoClient> };

export const hasDb = () => Boolean(process.env.MONGODB_URI);

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  globalForDb.mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect().catch((error) => {
    // Let the next call retry instead of caching a failed connection forever.
    globalForDb.mongo = undefined;
    throw error;
  });
  const client = await globalForDb.mongo;
  return client.db(process.env.MONGODB_DB || "reyan-portfolio");
}

/** Uploaded images (posters, renders, client logos) live in GridFS, served by app/api/media. */
export async function getMedia() {
  return new GridFSBucket(await getDb(), { bucketName: "media" });
}
