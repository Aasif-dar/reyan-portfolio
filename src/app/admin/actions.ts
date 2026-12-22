"use server";

import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { ObjectId, type Collection, type Document } from "mongodb";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { ImageAsset } from "@/data/types";
import { hasAdminPassword, login, logout, requireAdmin } from "@/lib/auth";
import { COLLECTIONS, CONTENT_TAG, type CollectionName } from "@/lib/content";
import { getDb, getMedia, hasDb } from "@/lib/db";
import { imageInfo, type ImageInfo } from "@/lib/image-size";
import { parseVideoLink } from "@/lib/video-link";

/** What every admin form gets back (useActionState). */
export type ActionState = { ok: boolean; message?: string };

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MEDIA_SRC = /^\/api\/media\/([a-f\d]{24})$/i;

/** A problem with what the user entered: its message is shown next to the form. */
class Invalid extends Error {}
const fail = (message: string): never => {
  throw new Invalid(message);
};

// ---------- Auth ----------

export async function loginAction(_: ActionState, form: FormData): Promise<ActionState> {
  if (!hasAdminPassword()) return { ok: false, message: "Set ADMIN_PASSWORD in .env.local and restart the server." };
  const password = form.get("password");
  if (typeof password !== "string" || !(await login(password))) {
    // shortcut: a fixed delay only slows guessing; add per-IP lockout if the admin URL gets attacked.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { ok: false, message: "Wrong password." };
  }
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

// ---------- Helpers ----------

/** Checks the session and the database, runs the change, refreshes the site. */
async function run(work: (uploaded: ObjectId[]) => Promise<string>): Promise<ActionState> {
  await requireAdmin(); // outside the try: its redirect must propagate
  if (!hasDb()) return { ok: false, message: "Saving needs a database: set MONGODB_URI in .env.local and restart." };
  const uploaded: ObjectId[] = [];
  try {
    const message = await work(uploaded);
    updateTag(CONTENT_TAG);
    return { ok: true, message };
  } catch (error) {
    // Don't leave files behind from a change that didn't save.
    await removeFiles(uploaded);
    if (error instanceof Invalid) return { ok: false, message: error.message };
    console.error("[admin]", error);
    return { ok: false, message: "Couldn't save. Check the database connection and try again." };
  }
}

function text(form: FormData, name: string, max = 200) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
const optional = (form: FormData, name: string, max?: number) => text(form, name, max) || undefined;
const required = (form: FormData, name: string, label: string, max?: number) => text(form, name, max) || fail(`${label} is required.`);

function objectId(value: string) {
  return /^[a-f\d]{24}$/i.test(value) ? new ObjectId(value) : fail("That item wasn't found. Reload the page.");
}
const formId = (form: FormData) => (text(form, "id") ? objectId(text(form, "id")) : null);

function collectionName(form: FormData): CollectionName {
  const name = text(form, "collection");
  return (COLLECTIONS as readonly string[]).includes(name) ? (name as CollectionName) : fail("Unknown list.");
}

/** The browser-made previews sent with an image input (see ImageInput), one per file; bad entries become undefined. */
function blurs(form: FormData, name: string): (string | undefined)[] {
  let list: unknown;
  try {
    list = JSON.parse(text(form, `${name}Blurs`, 100_000) || "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list.map((value) =>
    typeof value === "string" && value.length < 4000 && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(value) ? value : undefined,
  );
}

const files = (form: FormData, name: string) =>
  form.getAll(name).filter((file): file is File => file instanceof File && file.size > 0);

/** $set for defined fields, $unset for cleared ones (so nothing is stored as null). */
function setUnset(fields: Record<string, unknown>) {
  const $set: Document = {};
  const $unset: Document = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) $unset[key] = "";
    else $set[key] = value;
  }
  return Object.keys($unset).length ? { $set, $unset } : { $set };
}

async function updateExisting(collection: Collection, filter: Document, fields: Record<string, unknown>) {
  const result = await collection.updateOne(filter, setUnset(fields));
  if (!result.matchedCount) fail("That item no longer exists. Reload the page.");
}

async function nextOrder(collection: Collection, filter: Document = {}) {
  const last = await collection.find(filter).sort({ order: -1 }).limit(1).project<{ order?: number }>({ order: 1 }).next();
  return (last?.order ?? -1) + 1;
}

async function findOrFail(collection: Collection, id: ObjectId) {
  return (await collection.findOne({ _id: id })) ?? fail("That item no longer exists. Reload the page.");
}

// ---------- Images (GridFS) ----------

type CheckedImage = { name: string; bytes: Buffer; info: ImageInfo };

/** Validates an upload before anything is stored. */
async function checkImage(file: File): Promise<CheckedImage> {
  if (file.size > MAX_IMAGE_BYTES) fail(`${file.name} is over 15 MB. Use a smaller image.`);
  const bytes = Buffer.from(await file.arrayBuffer());
  const info = imageInfo(bytes) ?? fail(`${file.name} isn't a supported image. Use JPG, PNG, WebP or GIF.`);
  return { name: file.name || "image", bytes, info };
}

async function storeImage({ name, bytes, info }: CheckedImage, alt: string, uploaded: ObjectId[], blur?: string): Promise<ImageAsset> {
  const { type, width, height } = info;
  const stream = (await getMedia()).openUploadStream(name, { metadata: { contentType: type, width, height } });
  uploaded.push(stream.id);
  await pipeline(Readable.from([bytes]), stream);
  return { src: `/api/media/${stream.id}`, alt, width, height, ...(blur ? { blur } : {}) };
}

async function removeFiles(ids: ObjectId[]) {
  if (!ids.length) return;
  const media = await getMedia();
  await Promise.all(ids.map((id) => media.delete(id).catch((error) => console.error("[admin] media delete", error))));
}

/** Deletes the uploaded files behind these images (images from /public are left alone). */
function removeImages(images: (ImageAsset | undefined | null)[]) {
  return removeFiles(
    images.flatMap((image) => {
      const id = image && MEDIA_SRC.exec(image.src)?.[1];
      return id ? [new ObjectId(id)] : [];
    }),
  );
}

// ---------- Reels & commercials ----------

export async function saveVideo(_: ActionState, form: FormData) {
  return run(async () => {
    const kind = text(form, "kind");
    if (kind !== "reel" && kind !== "commercial") fail("Unknown video type.");
    const title = required(form, "title", "Title");
    const link = required(form, "link", "Video link", 2000);
    const source = parseVideoLink(link) ?? fail("That link isn't recognised. Paste a Google Drive, YouTube, Vimeo or direct .mp4 link.");
    const fields = {
      title,
      client: optional(form, "client"),
      source,
      aspect: kind === "reel" ? "9:16" : "16:9",
      featured: form.get("featured") === "on",
    };

    const videos = (await getDb()).collection("videos");
    const id = formId(form);
    if (id) {
      await updateExisting(videos, { _id: id, kind }, fields);
      return `Saved “${title}”.`;
    }
    await videos.insertOne({ ...setUnset(fields).$set, kind, order: await nextOrder(videos, { kind }), createdAt: new Date() });
    return `Added “${title}”.`;
  });
}

export async function toggleFeatured(_: ActionState, form: FormData) {
  return run(async () => {
    const videos = (await getDb()).collection("videos");
    const video = await findOrFail(videos, objectId(text(form, "id")));
    await videos.updateOne({ _id: video._id }, { $set: { featured: !video.featured } });
    return video.featured ? "Removed from featured." : "Featured.";
  });
}

// ---------- Clients ----------

export async function saveClient(_: ActionState, form: FormData) {
  return run(async (uploaded) => {
    const name = required(form, "name", "Name");
    const clients = (await getDb()).collection("clients");
    const id = formId(form);
    const existing = id ? await findOrFail(clients, id) : null;
    const file = files(form, "logo")[0];
    const upload = file ? await checkImage(file) : null;

    let logo = existing?.logo as ImageAsset | undefined;
    if (upload) logo = await storeImage(upload, `${name} logo`, uploaded);
    else if (form.get("removeLogo") === "on") logo = undefined;
    else if (logo) logo = { ...logo, alt: `${name} logo` };

    const fields = { name, industry: optional(form, "industry"), work: optional(form, "work", 300), logo };
    if (existing) {
      await updateExisting(clients, { _id: existing._id }, fields);
      if (existing.logo && existing.logo.src !== logo?.src) await removeImages([existing.logo]);
      return `Saved ${name}.`;
    }
    await clients.insertOne({ ...setUnset(fields).$set, order: await nextOrder(clients), createdAt: new Date() });
    return `Added ${name}.`;
  });
}

// ---------- Posters ----------

export async function savePoster(_: ActionState, form: FormData) {
  return run(async (uploaded) => {
    const title = required(form, "title", "Title");
    const posters = (await getDb()).collection("posters");
    const id = formId(form);
    const existing = id ? await findOrFail(posters, id) : null;
    const file = files(form, "image")[0];
    if (!file && !existing) fail("Choose the poster image.");
    const upload = file ? await checkImage(file) : null;

    const image: ImageAsset = upload
      ? await storeImage(upload, title, uploaded, blurs(form, "image")[0])
      : { ...(existing!.image as ImageAsset), alt: title };
    const fields = { title, client: optional(form, "client"), image };
    if (existing) {
      await updateExisting(posters, { _id: existing._id }, fields);
      if (upload) await removeImages([existing.image]);
      return `Saved “${title}”.`;
    }
    await posters.insertOne({ ...setUnset(fields).$set, order: await nextOrder(posters), createdAt: new Date() });
    return `Added “${title}”.`;
  });
}

// ---------- 3D models ----------

export async function saveModel(_: ActionState, form: FormData) {
  return run(async (uploaded) => {
    const title = required(form, "title", "Title");
    const models = (await getDb()).collection("models");
    const id = formId(form);
    const existing = id ? await findOrFail(models, id) : null;

    const turntableLink = text(form, "turntable", 2000);
    const turntable = turntableLink
      ? (parseVideoLink(turntableLink) ?? fail("The turntable link isn't recognised. Paste a Google Drive, YouTube, Vimeo or .mp4 link."))
      : undefined;

    const removed = new Set(form.getAll("removeRender").map(String));
    const current = (existing?.renders ?? []) as ImageAsset[];
    const kept = current.filter((render) => !removed.has(render.src));
    const checked = await Promise.all(files(form, "renders").map(checkImage));
    if (kept.length + checked.length === 0) fail("Add at least one render.");

    const previews = blurs(form, "renders");
    const added: ImageAsset[] = [];
    for (const [i, image] of checked.entries()) added.push(await storeImage(image, title, uploaded, previews[i]));
    const renders = [...kept, ...added].map((render, i) => ({ ...render, alt: `${title}, render ${i + 1}` }));

    const fields = {
      title,
      tools: optional(form, "tools"),
      description: optional(form, "description", 2000),
      renders,
      turntable,
    };
    if (existing) {
      await updateExisting(models, { _id: existing._id }, fields);
      await removeImages(current.filter((render) => removed.has(render.src)));
      return `Saved “${title}”.`;
    }
    await models.insertOne({ ...setUnset(fields).$set, order: await nextOrder(models), createdAt: new Date() });
    return `Added “${title}”.`;
  });
}

// ---------- Cloudinary video upload ----------

export type VideoUpload = { url: string; fields: Record<string, string> };

/**
 * Signs a direct browser-to-Cloudinary video upload, so big files never pass
 * through this server. The signature covers the folder and time, and expires
 * after an hour; the API secret stays on the server.
 */
export async function signVideoUpload(): Promise<ActionState & { upload?: VideoUpload }> {
  await requireAdmin();
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud || !key || !secret) {
    return { ok: false, message: "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in .env.local, then restart." };
  }
  const folder = process.env.CLOUDINARY_FOLDER?.trim() || "reyan-portfolio";
  const timestamp = String(Math.floor(Date.now() / 1000));
  // Cloudinary's scheme: SHA-1 of the sorted params, then the secret.
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");
  return {
    ok: true,
    upload: {
      url: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/video/upload`,
      fields: { api_key: key, folder, timestamp, signature },
    },
  };
}

// ---------- Any list: delete & reorder ----------

export async function deleteItem(_: ActionState, form: FormData) {
  return run(async () => {
    const collection = (await getDb()).collection(collectionName(form));
    const doc = await collection.findOneAndDelete({ _id: objectId(text(form, "id")) });
    if (!doc) fail("That item was already deleted.");
    await removeImages([doc!.logo, doc!.image, doc!.poster, ...((doc!.renders as ImageAsset[] | undefined) ?? [])]);
    return "Deleted.";
  });
}

export async function moveItem(_: ActionState, form: FormData) {
  return run(async () => {
    const name = collectionName(form);
    const step = text(form, "direction") === "up" ? -1 : 1;
    const collection = (await getDb()).collection(name);
    const item = await findOrFail(collection, objectId(text(form, "id")));

    // Renumber the whole list so items with equal or missing order still move.
    const list = await collection
      .find(name === "videos" ? { kind: item.kind } : {})
      .sort({ order: 1, _id: 1 })
      .project<{ _id: ObjectId }>({ _id: 1 })
      .toArray();
    const from = list.findIndex((doc) => doc._id.equals(item._id));
    const to = from + step;
    if (to < 0 || to >= list.length) return step < 0 ? "Already first." : "Already last.";
    [list[from], list[to]] = [list[to], list[from]];
    await collection.bulkWrite(
      list.map((doc, order) => ({ updateOne: { filter: { _id: doc._id }, update: { $set: { order } } } })),
    );
    return "Moved.";
  });
}
