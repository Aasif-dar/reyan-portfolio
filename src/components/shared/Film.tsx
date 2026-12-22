"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  type MotionValue,
  type TargetAndTransition,
  type Transition,
} from "framer-motion";
import { useLenis } from "lenis/react";
import type { VideoItem } from "@/data/types";
import {
  ANCHORS,
  ARRIVE_DISTANCE,
  EASE,
  LAST_STOP,
  clamp01,
  easeInOutQuart,
} from "@/lib/timeline";
import { VideoModal } from "./VideoModal";

/*
 * Film: the whole page is the reel, played by scrolling (see lib/timeline.ts).
 *
 * - A tall scroll track holds one sticky, letterboxed 16:9 stage. Every scene
 *   is a layer in that stage, and reads `progress` (the scroll position in
 *   stops) to place itself.
 * - When scrolling stops between two stops, the page settles on one of them,
 *   so a scene never rests half-way through a transition. One wheel flick,
 *   one key press or one swipe moves one scene.
 * - Invisible anchor blocks (#home, #featured …) sit at the stops, so in-page
 *   links and the navbar's scroll spy keep working.
 * - Past the last scene the stage scrolls away and the page scrolls normally;
 *   coming back up into the film settles on its last scene.
 */

/** Moving less than this from a stop (in stops) snaps back to it. */
const NUDGE = 0.03;
/** Wheel input is done after this long without a wheel event (ms). */
const WHEEL_IDLE = 120;
/** Touch, keyboard and scrollbar scrolling is done after this long without a scroll event (ms). */
const NATIVE_IDLE = 180;
/** Seconds for the settle animation (the reel's scene changes take 0.5–1 s). */
const SETTLE_DURATION = 0.9;

type FilmContextValue = {
  /** Scroll position in stops: 0 = hero at rest … LAST_STOP = CTA at rest. */
  progress: MotionValue<number>;
  /** The OS asks for reduced motion. False during server render and hydration. */
  reducedMotion: boolean;
  /** Scroll to a stop (settle animation, or a jump under reduced motion). */
  goTo: (stop: number) => void;
  /** Open the full player with sound and controls. */
  openVideo: (video: VideoItem) => void;
};

const FilmContext = createContext<FilmContextValue | null>(null);

export function useFilm(): FilmContextValue {
  const context = useContext(FilmContext);
  if (!context) throw new Error("useFilm must be used inside <Film>.");
  return context;
}

/** True once the scroll has reached `stop`. It stays true, so a scene's build plays once. */
export function useArrived(stop: number): boolean {
  const { progress } = useFilm();
  const [arrived, setArrived] = useState(() => Math.abs(progress.get() - stop) < ARRIVE_DISTANCE);
  useMotionValueEvent(progress, "change", (u) => {
    if (!arrived && Math.abs(u - stop) < ARRIVE_DISTANCE) setArrived(true);
  });
  return arrived;
}

/** True while the scroll position is strictly between `from` and `to` (in stops). */
export function useInRange(from: number, to: number): boolean {
  const { progress } = useFilm();
  const [inRange, setInRange] = useState(() => {
    const u = progress.get();
    return u > from && u < to;
  });
  useMotionValueEvent(progress, "change", (u) => setInRange(u > from && u < to));
  return inRange;
}

/**
 * Props for one timed step of a scene build: `from` → `to` with the reel's
 * delay, duration and curve, once `play` turns true. Under reduced motion the
 * element simply shows its final state.
 */
export function build(
  play: boolean,
  reducedMotion: boolean,
  from: TargetAndTransition,
  to: TargetAndTransition,
  transition: Transition,
) {
  return {
    initial: reducedMotion ? false : from,
    animate: play || reducedMotion ? to : from,
    transition: reducedMotion ? { duration: 0 } : transition,
  } as const;
}

/**
 * Title shine sweep (SPEC §1.4): before arrival the band waits off the left
 * end, then sweeps across once and parks at the right end.
 */
export function sweep(arrived: boolean, reducedMotion: boolean) {
  if (reducedMotion) return {};
  return arrived
    ? { className: "animate-sheen" }
    : { style: { backgroundPosition: "100% 0" } };
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** prefers-reduced-motion that renders `false` on the server and during hydration. */
export function useReducedMotionPreference(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

export function Film({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotionPreference();
  const progress = useMotionValue(0);
  const lenis = useLenis();
  const [video, setVideo] = useState<VideoItem | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const stepProbeRef = useRef<HTMLDivElement>(null);
  /** Document offset of the track, and the height of one stop (100svh), in px. */
  const metrics = useRef({ top: 0, step: 1 });
  /**
   * The stop the scroll last rested on. Snapping moves away from it by whole
   * stops. LAST_STOP + 1 means "below the film".
   */
  const restingStop = useRef(0);

  // Scroll position → progress, in stops.
  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      const probe = stepProbeRef.current;
      if (!track || !probe) return;
      metrics.current = {
        top: track.getBoundingClientRect().top + window.scrollY,
        step: probe.offsetHeight || window.innerHeight,
      };
    };
    const update = () => {
      const { top, step } = metrics.current;
      const raw = (window.scrollY - top) / step;
      const u = Math.min(LAST_STOP, Math.max(0, raw));
      progress.set(u);
      if (raw > LAST_STOP + 0.02) {
        restingStop.current = LAST_STOP + 1;
      } else {
        const nearest = Math.round(u);
        if (Math.abs(u - nearest) < 0.003) restingStop.current = nearest;
      }
    };
    const onResize = () => {
      measure();
      update();
    };

    onResize();
    const start = (window.scrollY - metrics.current.top) / metrics.current.step;
    restingStop.current = start > LAST_STOP + 0.02 ? LAST_STOP + 1 : Math.round(progress.get());
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", onResize);
    };
  }, [progress]);

  const scrollToStop = useCallback(
    (stop: number, duration = SETTLE_DURATION) => {
      const { top, step } = metrics.current;
      const y = top + stop * step;
      if (Math.abs(window.scrollY - y) < 1) return;
      if (lenis) {
        lenis.scrollTo(y, {
          duration,
          easing: easeInOutQuart,
          immediate: reducedMotion,
          force: true,
          onComplete: () => {
            restingStop.current = stop;
          },
        });
      } else {
        window.scrollTo({ top: y, behavior: reducedMotion ? "auto" : "smooth" });
      }
    },
    [lenis, reducedMotion],
  );

  // Settle on a stop when scrolling stops.
  useEffect(() => {
    if (!lenis) return;

    /**
     * The stop to settle on, given where the scroll is heading (in stops), or
     * null to leave the scroll where it is.
     */
    const targetFor = (u: number): number | null => {
      const from = restingStop.current;
      if (u < 0) return null;
      if (u > LAST_STOP) {
        // Below the film the page scrolls freely, but a flick from an earlier
        // scene that overshoots the last one settles on it.
        return from < LAST_STOP && u < LAST_STOP + 0.5 ? LAST_STOP : null;
      }
      const nearest = Math.round(u);
      if (Math.abs(u - from) < NUDGE) return from;
      if (u > from) return Math.min(LAST_STOP, Math.max(from + 1, nearest));
      return Math.max(0, Math.min(from - 1, nearest));
    };
    const toStops = (scroll: number) => (scroll - metrics.current.top) / metrics.current.step;
    const settle = (u: number) => {
      const target = targetFor(u);
      if (target !== null && Math.abs(u - target) > 0.002) scrollToStop(target);
    };

    let wheelTimer = 0;
    let nativeTimer = 0;
    let touching = false;

    // Wheel and trackpad: settle from where Lenis is heading, as soon as input stops.
    const onVirtualScroll = ({ event }: { event: Event }) => {
      if (event.type !== "wheel") return;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => settle(toStops(lenis.targetScroll)), WHEEL_IDLE);
    };

    // Touch, keyboard and scrollbar: settle once the native scroll has stopped.
    const settleNative = () => {
      if (!touching) settle(toStops(window.scrollY));
    };
    const onScroll = () => {
      if (lenis.isScrolling === "smooth") return;
      window.clearTimeout(nativeTimer);
      nativeTimer = window.setTimeout(settleNative, NATIVE_IDLE);
    };
    const onTouchStart = () => {
      touching = true;
      window.clearTimeout(nativeTimer);
    };
    const onTouchEnd = () => {
      touching = false;
      window.clearTimeout(nativeTimer);
      nativeTimer = window.setTimeout(settleNative, NATIVE_IDLE);
    };

    const offVirtual = lenis.on("virtual-scroll", onVirtualScroll);
    const offScroll = lenis.on("scroll", onScroll);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      offVirtual();
      offScroll();
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.clearTimeout(wheelTimer);
      window.clearTimeout(nativeTimer);
    };
  }, [lenis, scrollToStop]);

  // The page behind the player doesn't scroll.
  useEffect(() => {
    if (!lenis) return;
    if (video) lenis.stop();
    else lenis.start();
  }, [lenis, video]);

  /** Tabbing into a scene that isn't on screen brings it on screen. */
  const onFocusCapture = (event: FocusEvent<HTMLDivElement>) => {
    const scene = (event.target as HTMLElement).closest<HTMLElement>("[data-stop]");
    if (!scene) return;
    const stop = Number(scene.dataset.stop);
    if (Math.abs(progress.get() - stop) > 0.01) scrollToStop(stop, 0.75);
  };

  const context = useMemo<FilmContextValue>(
    () => ({
      progress,
      reducedMotion,
      goTo: (stop) => scrollToStop(stop),
      openVideo: setVideo,
    }),
    [progress, reducedMotion, scrollToStop],
  );

  return (
    <FilmContext.Provider value={context}>
      <div
        ref={trackRef}
        className="relative"
        // One viewport of scroll per scene change, plus the last screen.
        style={{ height: `calc(${LAST_STOP * 100}svh + 100lvh)` }}
      >
        <div ref={stepProbeRef} aria-hidden className="pointer-events-none invisible absolute h-svh w-px" />
        {ANCHORS.map((anchor) => (
          <div
            key={anchor.id}
            id={anchor.id}
            aria-hidden
            className="pointer-events-none absolute inset-x-0"
            style={{
              top: `${anchor.from * 100}svh`,
              height: `${(anchor.to - anchor.from + 1) * 100}svh`,
            }}
          />
        ))}

        <div className="sticky top-0 grid h-svh place-items-center overflow-clip">
          <div className="stage film-stage" onFocusCapture={onFocusCapture}>
            <div aria-hidden className="stage-backdrop" />
            {/* The reel's frame: scenes slide in and out through its edges.
                The preference for reduced motion is only known after hydration; the
                key remounts the scenes then, so they mount straight into their final
                state instead of finishing timed builds already under way. */}
            <div key={reducedMotion ? "reduced" : "full"} className="absolute inset-0 overflow-clip">
              <Disc reducedMotion={reducedMotion} />
              {children}
            </div>
          </div>
        </div>
      </div>

      <VideoModal video={video} onClose={() => setVideo(null)} />
    </FilmContext.Provider>
  );
}

/**
 * The dark porthole behind every scene, with the reel's opening iris
 * (SPEC §1.3): the disc grows from 38% to 56% of the frame height while an
 * outer rim expands past the frame and fades.
 */
function Disc({ reducedMotion }: { reducedMotion: boolean }) {
  const iris = { duration: 1.25, ease: EASE.outExpo };
  return (
    <>
      <motion.div
        aria-hidden
        className="stage-disc"
        initial={{ scale: 38 / 56 }}
        animate={{ scale: 1 }}
        transition={reducedMotion ? { duration: 0 } : iris}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -z-1 aspect-square w-[calc(150*var(--h))] -translate-1/2 rounded-full border-[length:calc(0.2*var(--h))] border-ref-disc-rim"
        initial={{ scale: 1, opacity: 1 }}
        animate={{ scale: 1.6, opacity: 0 }}
        transition={reducedMotion ? { duration: 0 } : iris}
      />
    </>
  );
}

/**
 * Opacity for a layer under reduced motion: scenes crossfade instead of
 * sliding. Half-way between two stops both scenes show at 50%.
 */
export function crossfade(distance: number): number {
  return clamp01(1 - distance);
}
