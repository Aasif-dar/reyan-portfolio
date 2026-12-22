"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CloudUpload } from "lucide-react";
import type { Client, ModelWork, Poster, VideoItem } from "@/data/types";
import { saveClient, saveModel, savePoster, saveVideo, signVideoUpload, type ActionState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { videoLink } from "@/lib/video-link";
import { Checkbox, Field, fileClass, inputClass, Status, SubmitButton, useAdminForm } from "./ui";

const IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";
const LINK_HINT = "Cloudinary (fastest), YouTube, Vimeo, Google Drive (shared as “Anyone with the link”) or a direct .mp4 link.";
/** A 16 px wide blurred preview of an image file, made in the browser (shown while the real image loads). */
async function blurOf(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = Math.max(1, Math.round((bitmap.height / bitmap.width) * 16));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.6);
}

/** An image file input plus a hidden `<name>Blurs` field holding each file's preview, in order. */
function ImageInput({ name, multiple, required }: { name: string; multiple?: boolean; required?: boolean }) {
  const [blurs, setBlurs] = useState("[]");
  return (
    <>
      <input
        type="file"
        name={name}
        multiple={multiple}
        accept={IMAGE_TYPES}
        required={required}
        className={fileClass}
        onChange={async (event) => {
          const chosen = Array.from(event.target.files ?? []);
          // A file the browser can't decode just gets no preview.
          setBlurs(JSON.stringify(await Promise.all(chosen.map((file) => blurOf(file).catch(() => "")))));
        }}
      />
      <input type="hidden" name={`${name}Blurs`} value={blurs} />
    </>
  );
}

/** Cloudinary's free plan caps a single video upload at 100 MB. */
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

/**
 * Uploads a video file straight from the browser to Cloudinary (signed by the
 * server), with progress, then hands back its link. The file input has no
 * name, so the file itself is never sent with the form.
 */
function CloudinaryUpload({ onUploaded }: { onUploaded: (url: string) => void }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const request = useRef<XMLHttpRequest | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  const upload = async (file: File) => {
    setMessage(null);
    if (!file.type.startsWith("video/")) return setMessage({ ok: false, text: "Choose a video file (MP4 or MOV)." });
    // shortcut: one request per file; files over 100 MB need Cloudinary's chunked upload (or a paid plan).
    if (file.size > MAX_VIDEO_BYTES) return setMessage({ ok: false, text: "That video is over 100 MB. Export a smaller file and try again." });

    setProgress(0);
    const signed = await signVideoUpload();
    if (!signed.ok || !signed.upload) {
      setProgress(null);
      return setMessage({ ok: false, text: signed.message ?? "Couldn't start the upload." });
    }
    const data = new FormData();
    data.append("file", file);
    for (const [key, value] of Object.entries(signed.upload.fields)) data.append(key, value);

    const xhr = new XMLHttpRequest();
    request.current = xhr;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      setProgress(null);
      let body: { secure_url?: string; error?: { message?: string } } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status === 200 && body.secure_url) {
        onUploaded(body.secure_url);
        setMessage({ ok: true, text: "Uploaded to Cloudinary. Press Save to put it on the site." });
      } else {
        setMessage({ ok: false, text: body.error?.message ?? `Upload failed (${xhr.status}).` });
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setMessage({ ok: false, text: "Upload failed. Check your connection and try again." });
    };
    xhr.open("POST", signed.upload.url);
    xhr.send(data);
  };

  const busy = progress !== null;
  return (
    <div className="grid gap-2 sm:col-span-2">
      <label
        className={cn(
          "flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-mint/35 bg-mint/[0.04] p-4 text-center transition-colors hover:bg-mint/[0.08] focus-within:outline-2 focus-within:outline-mint",
          busy && "pointer-events-none opacity-80",
        )}
      >
        <CloudUpload className="size-6 text-mint" aria-hidden />
        <span className="text-sm font-medium text-white">{busy ? `Uploading… ${progress}%` : "Upload a video to Cloudinary"}</span>
        <span className="text-xs text-white/45">MP4 or MOV, up to 100 MB. Or paste a link below.</span>
        <input
          type="file"
          accept="video/mp4,video/quicktime,video/webm,video/*"
          disabled={busy}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
      </label>
      {busy && (
        <div
          role="progressbar"
          aria-label="Upload progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 overflow-hidden rounded-full bg-white/10"
        >
          <div className="h-full rounded-full bg-mint transition-[width] duration-200" style={{ width: `${progress}%` }} />
        </div>
      )}
      <p role="status" className={cn("min-h-5 text-sm", message?.ok ? "text-mint" : "text-red-400")}>
        {message?.text}
      </p>
    </div>
  );
}

function Actions({ pending, editing, state }: { pending: boolean; editing: boolean; state: ActionState }) {
  return (
    <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
      <SubmitButton pending={pending}>{editing ? "Save changes" : "Add"}</SubmitButton>
      <Status state={state} />
    </div>
  );
}

export function VideoForm({ kind, video }: { kind: "reel" | "commercial"; video?: VideoItem }) {
  const { state, pending, formProps } = useAdminForm(saveVideo);
  const linkRef = useRef<HTMLInputElement>(null);
  return (
    <form {...formProps} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="kind" value={kind} />
      {video && <input type="hidden" name="id" value={video.id} />}
      <Field label="Title">
        <input name="title" required maxLength={200} defaultValue={video?.title} className={inputClass} />
      </Field>
      <Field label="Client (optional)">
        <input name="client" maxLength={200} defaultValue={video?.client} className={inputClass} />
      </Field>
      <CloudinaryUpload
        onUploaded={(url) => {
          if (linkRef.current) linkRef.current.value = url;
        }}
      />
      <Field label="Video link" hint={`${LINK_HINT} ${kind === "reel" ? "Shown vertical (9:16)." : "Shown wide (16:9)."}`} className="sm:col-span-2">
        <input
          ref={linkRef}
          name="link"
          required
          inputMode="url"
          placeholder="https://res.cloudinary.com/…/video/upload/…/reel.mp4"
          defaultValue={video ? videoLink(video.source) : undefined}
          className={inputClass}
        />
      </Field>
      <div className="sm:col-span-2">
        <Checkbox
          name="featured"
          label={kind === "reel" ? "Featured (shown on the featured ring)" : "Featured (shown first)"}
          defaultChecked={video?.featured}
        />
      </div>
      <Actions pending={pending} editing={Boolean(video)} state={state} />
    </form>
  );
}

export function ClientForm({ client }: { client?: Client }) {
  const { state, pending, formProps } = useAdminForm(saveClient);
  return (
    <form {...formProps} className="grid gap-4 sm:grid-cols-2">
      {client && <input type="hidden" name="id" value={client.id} />}
      <Field label="Name">
        <input name="name" required maxLength={200} defaultValue={client?.name} className={inputClass} />
      </Field>
      <Field label="Industry (optional)">
        <input name="industry" maxLength={200} placeholder="Automotive" defaultValue={client?.industry} className={inputClass} />
      </Field>
      <Field label="Work (optional)" className="sm:col-span-2">
        <input name="work" maxLength={300} placeholder="Launch reels and dealership ads" defaultValue={client?.work} className={inputClass} />
      </Field>
      <Field label={client?.logo ? "Replace logo (optional)" : "Logo (optional)"} hint="JPG, PNG, WebP or GIF, up to 15 MB.">
        <input type="file" name="logo" accept={IMAGE_TYPES} className={fileClass} />
      </Field>
      {client?.logo && (
        <div className="flex items-center gap-3 self-end">
          <Image src={client.logo.src} alt="" width={44} height={44} className="size-11 rounded-md bg-white/5 object-contain" />
          <Checkbox name="removeLogo" label="Remove logo" />
        </div>
      )}
      <Actions pending={pending} editing={Boolean(client)} state={state} />
    </form>
  );
}

export function PosterForm({ poster }: { poster?: Poster }) {
  const { state, pending, formProps } = useAdminForm(savePoster);
  return (
    <form {...formProps} className="grid gap-4 sm:grid-cols-2">
      {poster && <input type="hidden" name="id" value={poster.id} />}
      <Field label="Title">
        <input name="title" required maxLength={200} defaultValue={poster?.title} className={inputClass} />
      </Field>
      <Field label="Client (optional)">
        <input name="client" maxLength={200} defaultValue={poster?.client} className={inputClass} />
      </Field>
      <Field
        label={poster ? "Replace image (optional)" : "Poster image"}
        hint="JPG, PNG, WebP or GIF, up to 15 MB."
        className="sm:col-span-2"
      >
        <ImageInput name="image" required={!poster} />
      </Field>
      <Actions pending={pending} editing={Boolean(poster)} state={state} />
    </form>
  );
}

export function ModelForm({ model }: { model?: ModelWork }) {
  const { state, pending, formProps } = useAdminForm(saveModel);
  return (
    <form {...formProps} className="grid gap-4 sm:grid-cols-2">
      {model && <input type="hidden" name="id" value={model.id} />}
      <Field label="Title">
        <input name="title" required maxLength={200} defaultValue={model?.title} className={inputClass} />
      </Field>
      <Field label="Tools (optional)">
        <input name="tools" maxLength={200} placeholder="Blender · Cycles" defaultValue={model?.tools} className={inputClass} />
      </Field>
      <Field label="Description (optional)" className="sm:col-span-2">
        <textarea
          name="description"
          rows={3}
          maxLength={2000}
          defaultValue={model?.description}
          className={`${inputClass} h-auto py-2.5`}
        />
      </Field>
      <Field
        label={model ? "Add renders (optional)" : "Renders"}
        hint="Choose one or more images. The first render is the cover."
      >
        <ImageInput name="renders" multiple required={!model} />
      </Field>
      <Field label="Turntable video link (optional)" hint={LINK_HINT}>
        <input
          name="turntable"
          inputMode="url"
          defaultValue={model?.turntable ? videoLink(model.turntable) : undefined}
          className={inputClass}
        />
      </Field>
      {model && model.renders.length > 0 && (
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-medium text-white/80">Current renders</legend>
          <ul className="flex flex-wrap gap-3">
            {model.renders.map((render, i) => (
              <li key={render.src} className="grid gap-1">
                <Image
                  src={render.src}
                  alt={render.alt}
                  width={render.width}
                  height={render.height}
                  sizes="112px"
                  className="h-20 w-28 rounded-md bg-white/5 object-cover"
                />
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs text-white/70">
                  <input type="checkbox" name="removeRender" value={render.src} className="size-5 accent-mint" />
                  Remove{i === 0 ? " (cover)" : ""}
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      <Actions pending={pending} editing={Boolean(model)} state={state} />
    </form>
  );
}
