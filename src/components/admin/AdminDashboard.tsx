"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Box,
  Building2,
  CheckCircle2,
  Clapperboard,
  ExternalLink,
  ImageIcon,
  ImageOff,
  LayoutDashboard,
  LogOut,
  MonitorPlay,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import type { Content, VideoItem } from "@/data/types";
import { deleteItem, logoutAction, moveItem, toggleFeatured } from "@/app/admin/actions";
import { isCloudinaryStill, posterSource } from "@/lib/poster";
import { cn } from "@/lib/utils";
import { ClientForm, ModelForm, PosterForm, VideoForm } from "./editors";
import { focusRing, IconAction, inputClass } from "./ui";

type Tab = keyof Content;
type View = Tab | "overview";
type Collection = "videos" | "clients" | "posters" | "models";
type Shape = "tall" | "wide" | "square";

export type Services = { database: boolean; cloudinary: boolean };

const TABS: { key: Tab; label: string; singular: string; icon: ComponentType<{ className?: string }>; blurb: string }[] = [
  { key: "reels", label: "Reels", singular: "reel", icon: Clapperboard, blurb: "Vertical videos. Starred reels go on the FEATURED ring." },
  { key: "commercials", label: "Commercials", singular: "commercial", icon: MonitorPlay, blurb: "Wide videos. Starred ones are shown first." },
  { key: "clients", label: "Clients", singular: "client", icon: Building2, blurb: "The flick-card deck. Use white logos on a transparent background." },
  { key: "posters", label: "Posters", singular: "poster", icon: ImageIcon, blurb: "The Graphic Design gallery." },
  { key: "models", label: "3D Models", singular: "3D model", icon: Box, blurb: "Renders, with an optional turntable video." },
];

type Row = {
  id: string;
  title: string;
  meta?: string;
  thumb?: string | null;
  featured?: boolean;
  editor: ReactNode;
};

type Panel = { collection: Collection; shape: Shape; rows: Row[]; add: ReactNode };

/** The open add/edit panel. */
type Drawer = { title: string; body: ReactNode } | null;

export function AdminDashboard({ content, services, notice }: { content: Content; services: Services; notice?: ReactNode }) {
  const [view, setView] = useState<View>("overview");
  const [drawer, setDrawer] = useState<Drawer>(null);
  const readOnly = !services.database;

  const videoRows = (videos: VideoItem[], kind: "reel" | "commercial"): Row[] =>
    videos.map((video) => ({
      id: video.id,
      title: video.title,
      meta: [video.client, sourceLabel(video)].filter(Boolean).join(" · "),
      thumb: posterSource(video, 240),
      featured: Boolean(video.featured),
      editor: <VideoForm kind={kind} video={video} />,
    }));

  const panels: Record<Tab, Panel> = {
    reels: { collection: "videos", shape: "tall", rows: videoRows(content.reels, "reel"), add: <VideoForm kind="reel" /> },
    commercials: { collection: "videos", shape: "wide", rows: videoRows(content.commercials, "commercial"), add: <VideoForm kind="commercial" /> },
    clients: {
      collection: "clients",
      shape: "square",
      rows: content.clients.map((client) => ({
        id: client.id,
        title: client.name,
        meta: [client.industry, client.work].filter(Boolean).join(" · "),
        thumb: client.logo?.src,
        editor: <ClientForm client={client} />,
      })),
      add: <ClientForm />,
    },
    posters: {
      collection: "posters",
      shape: "tall",
      rows: content.posters.map((poster) => ({
        id: poster.id,
        title: poster.title,
        meta: poster.client,
        thumb: poster.image.src,
        editor: <PosterForm poster={poster} />,
      })),
      add: <PosterForm />,
    },
    models: {
      collection: "models",
      shape: "wide",
      rows: content.models.map((model) => ({
        id: model.id,
        title: model.title,
        meta: [model.tools, `${model.renders.length} render${model.renders.length === 1 ? "" : "s"}`, model.turntable && "turntable"]
          .filter(Boolean)
          .join(" · "),
        thumb: model.renders[0]?.src,
        editor: <ModelForm model={model} />,
      })),
      add: <ModelForm />,
    },
  };

  const openAdd = (tab: Tab) => {
    const meta = TABS.find((t) => t.key === tab)!;
    setDrawer({ title: `Add ${meta.singular}`, body: panels[tab].add });
  };

  const nav = (
    <ul className="grid gap-1">
      <NavItem active={view === "overview"} onClick={() => setView("overview")} icon={LayoutDashboard} label="Overview" />
      {TABS.map((t) => (
        <NavItem key={t.key} active={view === t.key} onClick={() => setView(t.key)} icon={t.icon} label={t.label} count={content[t.key].length} />
      ))}
    </ul>
  );

  return (
    <div className="min-h-dvh bg-[#060807] lg:grid lg:grid-cols-[16rem_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-white/[0.07] bg-black/40 p-4 lg:flex">
        <Brand />
        <nav aria-label="Admin" className="mt-8 flex-1">
          {nav}
        </nav>
        <SessionLinks />
      </aside>

      <div className="min-w-0">
        {/* Top bar (mobile) */}
        <header className="sticky top-0 z-20 border-b border-white/[0.07] bg-[#060807]/95 px-4 pt-4 lg:hidden">
          <div className="flex items-center justify-between">
            <Brand />
            <SessionLinks compact />
          </div>
          <nav aria-label="Admin" className="-mx-4 mt-3 overflow-x-auto px-4 pb-3 [&_ul]:flex [&_ul]:min-w-max">
            {nav}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl px-4 pt-8 pb-24 sm:px-8">
          {notice}
          {view === "overview" ? (
            <Overview content={content} services={services} onOpen={setView} onAdd={openAdd} />
          ) : (
            <ListView
              key={view}
              tab={view}
              panel={panels[view]}
              readOnly={readOnly}
              onAdd={() => openAdd(view)}
              onEdit={(row) => setDrawer({ title: `Edit “${row.title}”`, body: row.editor })}
            />
          )}
        </main>
      </div>

      <DrawerPanel drawer={drawer} readOnly={readOnly} onClose={() => setDrawer(null)} />
    </div>
  );
}

function sourceLabel(video: VideoItem) {
  const { source } = video;
  if (source.kind === "mp4") return /res\.cloudinary\.com/.test(source.url) ? "Cloudinary" : "MP4 link";
  return { drive: "Google Drive", youtube: "YouTube", vimeo: "Vimeo" }[source.kind];
}

function Brand() {
  return (
    <div>
      <p className="text-[0.65rem] font-semibold tracking-[0.25em] text-mint uppercase">Reyan Reyaz</p>
      <p className="font-display text-2xl leading-none text-white uppercase">Studio Admin</p>
    </div>
  );
}

function SessionLinks({ compact = false }: { compact?: boolean }) {
  const item = cn(
    "inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white",
    focusRing,
  );
  return (
    <div className={cn("flex gap-1", compact ? "items-center" : "flex-col border-t border-white/[0.07] pt-4")}>
      <Link href="/" target="_blank" className={item}>
        <ExternalLink className="size-4" aria-hidden />
        <span className={cn(compact && "sr-only")}>View site</span>
      </Link>
      <form action={logoutAction}>
        <button type="submit" className={cn(item, "w-full")}>
          <LogOut className="size-4" aria-hidden />
          <span className={cn(compact && "sr-only")}>Log out</span>
        </button>
      </form>
    </div>
  );
}

function NavItem({
  active,
  onClick,
  icon: Icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: ComponentType<{ className?: string }>;
  label: string;
  count?: number;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium whitespace-nowrap text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white",
          active && "bg-mint/[0.12] text-mint hover:bg-mint/[0.15] hover:text-mint",
          focusRing,
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 text-left">{label}</span>
        {count !== undefined && (
          <span className={cn("rounded-full bg-white/[0.08] px-2 py-0.5 text-xs tabular-nums", active && "bg-mint/20")}>{count}</span>
        )}
      </button>
    </li>
  );
}

function Overview({
  content,
  services,
  onOpen,
  onAdd,
}: {
  content: Content;
  services: Services;
  onOpen: (tab: Tab) => void;
  onAdd: (tab: Tab) => void;
}) {
  const featured = content.reels.filter((reel) => reel.featured).length;
  return (
    <div>
      <h1 className="font-display text-4xl text-white uppercase sm:text-5xl">Overview</h1>
      <p className="mt-2 text-sm text-white/55">Everything on the portfolio, in one place. Changes go live as soon as you save.</p>

      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {TABS.map(({ key, label, icon: Icon }) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => onOpen(key)}
              className={cn(
                "group grid w-full gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-left transition-colors hover:border-mint/40 hover:bg-mint/[0.05]",
                focusRing,
              )}
            >
              <Icon className="size-5 text-mint" aria-hidden />
              <span className="font-display text-4xl leading-none text-white tabular-nums">{content[key].length}</span>
              <span className="text-sm text-white/60 group-hover:text-white">
                {label}
                {key === "reels" && <span className="text-white/40"> · {featured} featured</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-xs font-semibold tracking-[0.2em] text-white/50 uppercase">Quick add</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {TABS.map(({ key, singular }) => (
          <button
            key={key}
            type="button"
            onClick={() => onAdd(key)}
            className={cn(
              "inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-medium text-white/85 transition-colors hover:border-mint hover:text-mint",
              focusRing,
            )}
          >
            <Plus className="size-4" aria-hidden /> Add {singular}
          </button>
        ))}
      </div>

      <h2 className="mt-12 text-xs font-semibold tracking-[0.2em] text-white/50 uppercase">Connections</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        <Connection
          ok={services.database}
          name="MongoDB"
          okText="Connected. Edits are saved and go live instantly."
          missingText="Not connected: add MONGODB_URI to .env.local and restart. Until then nothing can be saved."
        />
        <Connection
          ok={services.cloudinary}
          name="Cloudinary"
          okText="Ready. Upload videos straight from the reel and commercial forms."
          missingText="Not set: add the CLOUDINARY_ keys to .env.local to upload videos here. Links still work."
        />
      </ul>
    </div>
  );
}

function Connection({ ok, name, okText, missingText }: { ok: boolean; name: string; okText: string; missingText: string }) {
  const Icon = ok ? CheckCircle2 : TriangleAlert;
  return (
    <li className={cn("flex gap-3 rounded-2xl border p-4", ok ? "border-mint/25 bg-mint/[0.04]" : "border-amber-400/25 bg-amber-400/[0.05]")}>
      <Icon className={cn("mt-0.5 size-5 shrink-0", ok ? "text-mint" : "text-amber-300")} aria-hidden />
      <div>
        <p className="font-medium text-white">{name}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/60">{ok ? okText : missingText}</p>
      </div>
    </li>
  );
}

function ListView({
  tab,
  panel,
  readOnly,
  onAdd,
  onEdit,
}: {
  tab: Tab;
  panel: Panel;
  readOnly: boolean;
  onAdd: () => void;
  onEdit: (row: Row) => void;
}) {
  const meta = TABS.find((t) => t.key === tab)!;
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const rows = needle ? panel.rows.filter((row) => `${row.title} ${row.meta ?? ""}`.toLowerCase().includes(needle)) : panel.rows;

  return (
    <section aria-labelledby="list-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="list-title" className="font-display text-4xl text-white uppercase sm:text-5xl">
            {meta.label} <span className="text-white/30 tabular-nums">{panel.rows.length}</span>
          </h1>
          <p className="mt-2 text-sm text-white/55">{meta.blurb}</p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full bg-mint px-5 text-sm font-semibold text-black transition hover:brightness-110",
            focusRing,
          )}
        >
          <Plus className="size-4" aria-hidden /> Add {meta.singular}
        </button>
      </div>

      {panel.rows.length > 5 && (
        <label className="relative mt-6 block max-w-sm">
          <span className="sr-only">Search {meta.label.toLowerCase()}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${meta.label.toLowerCase()}…`} className={cn(inputClass, "pl-9")} />
        </label>
      )}

      {panel.rows.length === 0 ? (
        <div className="mt-6 grid place-items-center gap-3 rounded-2xl border border-dashed border-white/15 px-6 py-16 text-center">
          <p className="text-white/60">No {meta.label.toLowerCase()} yet.</p>
          <button type="button" onClick={onAdd} className={cn("text-sm font-medium text-mint hover:underline", focusRing)}>
            Add the first {meta.singular}
          </button>
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-white/50">Nothing matches “{query}”.</p>
      ) : (
        <ItemList rows={rows} filtered={Boolean(needle)} collection={panel.collection} shape={panel.shape} readOnly={readOnly} isVideo={panel.collection === "videos"} onEdit={onEdit} />
      )}
    </section>
  );
}

const SHAPES: Record<Shape, string> = {
  tall: "h-16 w-9",
  wide: "h-12 w-21",
  square: "size-12",
};

const textAction = cn(
  "inline-flex h-11 items-center gap-2 rounded-lg px-3 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white",
  focusRing,
);

function ItemList({
  rows,
  filtered,
  collection,
  shape,
  readOnly,
  isVideo,
  onEdit,
}: {
  rows: Row[];
  filtered: boolean;
  collection: Collection;
  shape: Shape;
  readOnly: boolean;
  isVideo: boolean;
  onEdit: (row: Row) => void;
}) {
  return (
    <ol className="mt-6 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
      {rows.map((row, i) => (
        <li key={row.id} className="flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-white/[0.025] sm:gap-4 sm:px-4">
          <span className="hidden w-6 shrink-0 text-right text-xs text-white/30 tabular-nums sm:block">{i + 1}</span>
          <div className={cn("relative shrink-0 overflow-hidden rounded-md bg-white/5", SHAPES[shape], shape === "square" && "bg-white/[0.04] p-1.5")}>
            {row.thumb ? (
              <Image src={row.thumb} unoptimized={isCloudinaryStill(row.thumb)} alt="" fill sizes="96px" className={shape === "square" ? "object-contain p-1.5" : "object-cover"} />
            ) : (
              <ImageOff className="absolute inset-0 m-auto size-4 text-white/25" aria-hidden />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 truncate font-medium text-white">
              <span className="truncate">{row.title}</span>
              {row.featured && <span className="shrink-0 rounded-full bg-mint/15 px-2 py-0.5 text-[0.65rem] font-semibold tracking-wider text-mint uppercase">Featured</span>}
            </p>
            {row.meta && <p className="truncate text-xs text-white/45">{row.meta}</p>}
          </div>

          <div className="flex shrink-0 items-center">
            {isVideo && (
              <IconAction
                action={toggleFeatured}
                fields={{ id: row.id }}
                label={row.featured ? `Unfeature ${row.title}` : `Feature ${row.title}`}
                pressed={row.featured}
                disabled={readOnly}
              >
                <Star className={cn("size-5", row.featured && "fill-mint text-mint")} aria-hidden />
              </IconAction>
            )}
            {/* Reordering a filtered list would be confusing: only offered on the full list. */}
            {!filtered && (
              <>
                <IconAction action={moveItem} fields={{ collection, id: row.id, direction: "up" }} label={`Move ${row.title} up`} disabled={readOnly || i === 0}>
                  <ArrowUp className="size-4" aria-hidden />
                </IconAction>
                <IconAction
                  action={moveItem}
                  fields={{ collection, id: row.id, direction: "down" }}
                  label={`Move ${row.title} down`}
                  disabled={readOnly || i === rows.length - 1}
                >
                  <ArrowDown className="size-4" aria-hidden />
                </IconAction>
              </>
            )}
            <button type="button" onClick={() => onEdit(row)} aria-label={`Edit ${row.title}`} className={textAction}>
              <Pencil className="size-4" aria-hidden />
              <span className="hidden md:inline">Edit</span>
            </button>
            <IconAction
              action={deleteItem}
              fields={{ collection, id: row.id }}
              label={`Delete ${row.title}`}
              confirm={`Delete “${row.title}”? This can't be undone.`}
              disabled={readOnly}
              danger
            >
              <Trash2 className="size-4" aria-hidden />
            </IconAction>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Side panel (a modal <dialog>) holding the add or edit form. */
function DrawerPanel({ drawer, readOnly, onClose }: { drawer: Drawer; readOnly: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (drawer && !dialog.open) dialog.showModal();
    if (!drawer && dialog.open) dialog.close();
  }, [drawer]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop (the dialog itself, outside the panel) closes it.
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="drawer-title"
      data-lenis-prevent
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl border-l border-white/10 bg-[#0b0e0d] p-0 text-white backdrop:bg-black/70"
    >
      {drawer && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
            <h2 id="drawer-title" className="truncate font-display text-2xl uppercase">
              {drawer.title}
            </h2>
            <button type="button" onClick={onClose} aria-label="Close" className={cn("grid size-11 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white", focusRing)}>
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            {readOnly && (
              <p className="mb-5 flex gap-2 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] p-3 text-sm text-amber-100">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden />
                Connect MongoDB (MONGODB_URI in .env.local) to save. You can still fill in the form and upload videos.
              </p>
            )}
            {drawer.body}
          </div>
        </div>
      )}
    </dialog>
  );
}
