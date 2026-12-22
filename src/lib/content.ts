import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Document, WithId } from "mongodb";
import type { Client, Content, ModelWork, Poster, VideoItem } from "@/data/types";
import { reels as seedReels } from "@/data/reels";
import { commercials as seedCommercials } from "@/data/commercials";
import { clients as seedClients } from "@/data/experience";
import { sampleModels, samplePosters } from "@/data/samples";
import { getDb, hasDb } from "./db";

/**
 * The site's editable content (reels, commercials, clients, posters, 3D work).
 * It lives in MongoDB and is managed at /admin. Reads are cached and tagged
 * CONTENT_TAG; every admin change calls updateTag(CONTENT_TAG).
 *
 * The first time the database is used it is filled with the content that used
 * to live in src/data, so nothing is lost. Without MONGODB_URI (or when the
 * database can't be reached) the site shows that same src/data content.
 */

export const CONTENT_TAG = "content";

export const COLLECTIONS = ["videos", "clients", "posters", "models"] as const;
export type CollectionName = (typeof COLLECTIONS)[number];

/** Cards on the FEATURED ring (see ReelRing COUNT). */
const DEFAULT_FEATURED = 10;

export const staticContent: Content = {
  reels: seedReels.map((reel, i) => ({ ...reel, featured: i < DEFAULT_FEATURED })),
  commercials: seedCommercials,
  clients: seedClients.map((client) => ({ id: `client-${client.name}`, ...client })),
  posters: samplePosters,
  models: sampleModels,
};

/** Strips Mongo's _id/order fields and gives each item a string id. */
function toItem<T>(doc: WithId<Document>): T {
  const item: Document = { ...doc, id: String(doc._id) };
  for (const key of ["_id", "order", "kind", "createdAt"]) delete item[key];
  return item as T;
}

/** A src/data item as a new document: Mongo assigns the id. */
function asDoc(item: { id: string }, extra: Document): Document {
  const doc: Document = { ...item, ...extra };
  delete doc.id;
  return doc;
}

/**
 * Fills the database with the src/data content. Each step runs once (it's
 * recorded in `meta`), so later admin edits and deletions are never undone.
 */
export async function ensureSeeded() {
  const db = await getDb();
  const meta = db.collection<{ _id: string; at: Date }>("meta");
  const done = new Set((await meta.find().toArray()).map((doc) => doc._id));
  const now = new Date();
  if (!done.has("seed")) {
    await seedVideosAndClients(now);
    await meta.updateOne({ _id: "seed" }, { $setOnInsert: { at: now } }, { upsert: true });
  }
  if (!done.has("seed-samples")) {
    // Sample posters and 3D pieces go into empty lists; logos go to clients that have none.
    if ((await db.collection("posters").countDocuments()) === 0)
      await db.collection("posters").insertMany(samplePosters.map((p, i) => asDoc(p, { order: i, createdAt: now })));
    if ((await db.collection("models").countDocuments()) === 0)
      await db.collection("models").insertMany(sampleModels.map((m, i) => asDoc(m, { order: i, createdAt: now })));
    for (const client of seedClients.filter((c) => c.logo)) {
      await db.collection("clients").updateOne({ name: client.name, logo: { $exists: false } }, { $set: { logo: client.logo } });
    }
    await meta.updateOne({ _id: "seed-samples" }, { $setOnInsert: { at: now } }, { upsert: true });
  }
}

async function seedVideosAndClients(now: Date) {
  const db = await getDb();
  const videos = [
    ...staticContent.reels.map((v, i) => asDoc(v, { kind: "reel", order: i, createdAt: now })),
    ...staticContent.commercials.map((v, i) =>
      asDoc(v, { kind: "commercial", featured: false, order: i, createdAt: now }),
    ),
  ];
  const clients = staticContent.clients.map((c, i) => asDoc(c, { order: i, createdAt: now }));

  if ((await db.collection("videos").countDocuments()) === 0) await db.collection("videos").insertMany(videos);
  if ((await db.collection("clients").countDocuments()) === 0) await db.collection("clients").insertMany(clients);
}

/** Reads everything straight from the database (admin pages use this). */
export async function readContent(): Promise<Content> {
  await ensureSeeded();
  const db = await getDb();
  const sorted = (name: CollectionName, filter: Document = {}) =>
    db.collection(name).find(filter).sort({ order: 1, _id: 1 }).toArray();

  const [reels, commercials, clients, posters, models] = await Promise.all([
    sorted("videos", { kind: "reel" }),
    sorted("videos", { kind: "commercial" }),
    sorted("clients"),
    sorted("posters"),
    sorted("models"),
  ]);
  return {
    reels: reels.map(toItem<VideoItem>),
    commercials: commercials.map(toItem<VideoItem>),
    clients: clients.map(toItem<Client>),
    posters: posters.map(toItem<Poster>),
    models: models.map(toItem<ModelWork>),
  };
}

/** The public site's content, cached until the admin changes something. */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!hasDb()) {
    cacheLife("max");
    return staticContent;
  }
  try {
    const content = await readContent();
    cacheLife("max");
    return content;
  } catch (error) {
    console.error("[content] MongoDB unavailable, showing the built-in content:", error);
    // Retry the database soon rather than keeping the fallback.
    cacheLife("minutes");
    return staticContent;
  }
}

/**
 * Splits the reels between the FEATURED ring and the REELS scene. The ring
 * holds 10 cards: reels marked featured first, topped up with the others.
 * The scene shows the next four reels that aren't on the ring.
 */
export function arrangeReels(reels: VideoItem[]) {
  const ordered = [...reels.filter((reel) => reel.featured), ...reels.filter((reel) => !reel.featured)];
  const featured = ordered.slice(0, DEFAULT_FEATURED);
  const rest = ordered.slice(DEFAULT_FEATURED);
  const scene = (rest.length ? rest : featured).slice(0, 4);
  return { featured, scene };
}

/** Featured commercials first, keeping their order otherwise. */
export function arrangeCommercials(commercials: VideoItem[]) {
  return [...commercials.filter((c) => c.featured), ...commercials.filter((c) => !c.featured)];
}
