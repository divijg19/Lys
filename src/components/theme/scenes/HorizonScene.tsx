"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PreviewTime } from "@/hooks/useDayPhase";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { nextPhase, scenes } from "./horizon/journey";
import { player, type Status } from "./horizon/player";

export default function HorizonScene({ minutes }: { minutes?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const playback = useRef<ReturnType<typeof player> | null>(null);
  const reduced = usePrefersReducedMotion();
  const preview = useContext(PreviewTime);
  const time = minutes ?? preview;
  const [status, setStatus] = useState<Status>();
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    playback.current = player(context, setStatus);
    return () => {
      playback.current?.dispose();
      playback.current = null;
    };
  }, []);
  useEffect(() => {
    playback.current?.configure(time, reduced);
  }, [time, reduced]);
  return (
    <>
      <canvas
        ref={canvas}
        width={640}
        height={360}
        className="absolute inset-0 size-full object-cover [image-rendering:pixelated]"
        aria-hidden
      />
      {status &&
        createPortal(
          <SceneControl
            status={status}
            advance={() => playback.current?.advance()}
          />,
          document.body
        )}
    </>
  );
}

function SceneControl({ status, advance }: { status: Status; advance: () => void }) {
  const { phase, live, busy, returning, error } = status;
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const touched = useRef(false);
  useEffect(() => {
    if (status.busy || !touched.current) return;
    touched.current = false;
    setShow(true);
    const timer = setTimeout(() => setShow(false), 2500);
    return () => clearTimeout(timer);
  }, [status]);
  const label = error
    ? "Retry scene"
    : returning
      ? "Return to local time"
      : `Next scene: ${scenes[nextPhase(phase)].name}`;
  const caption = error
    ? "Scene unavailable"
    : `${scenes[phase].name} · ${live ? "Live" : [Math.floor(scenes[phase].minutes / 60), scenes[phase].minutes % 60].map((n) => String(n).padStart(2, "0")).join(":")}`;
  const glyph = returning
    ? "M4 2h8v1H4zM4 13h8v1H4zM2 4h1v8H2zM13 4h1v8h-1zM3 3h1v1H3zM12 3h1v1h-1zM3 12h1v1H3zM12 12h1v1h-1zM7 5h1v3h3v1H7z"
    : {
        morning: "M3 6h9v1h2v4h-2v1h-1v1H4v-1H3zM12 8v2h1V8zM2 14h11v1H2zM5 2h1v3H5zM8 1h1v3H8z",
        night:
          "M6 1h3v1H7v2H6v4h1v2h2v1h4v-1h1v2h-2v1h-2v1H5v-1H3v-2H2V5h1V3h3zM11 3h1v1h1v1h-1v1h-1V5h-1V4h1z",
        evening: "M2 9h2V6h2V5h4v1h2v3h2v1H2zM4 11h8v1H4zM6 13h4v1H6z",
        "early-morning": "M2 11h2V8h2V7h4v1h2v3h2v1H2zM7 2h2v3H7zM2 5h2v2H2zM12 5h2v2h-2z",
        afternoon:
          "M4 2h8v1h1v9h-2v1h1v1h-2v-2H6v2H4v-1h1v-1H3V3h1zM5 4v4h6V4zM5 9v1h1V9zM10 9v1h1V9z",
        "late-night": "M2 3h12v10H2zM3 4v8h4V4zM9 4v8h4V4zM4 6h2v2H4z",
      }[nextPhase(phase)];
  return (
    <div
      data-horizon-control=""
      className="fixed z-30 right-[max(1rem,env(safe-area-inset-right))] bottom-[max(5rem,env(safe-area-inset-bottom))] lg:bottom-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <span
        role="status"
        className="sr-only"
      >
        {busy ? "" : caption}
      </span>
      <button
        type="button"
        aria-label={busy ? "Changing scene" : label}
        aria-description={busy ? undefined : caption}
        data-caption={show && !busy && !dismissed}
        data-dismissed={dismissed}
        onPointerEnter={() => setDismissed(false)}
        onFocus={() => setDismissed(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setDismissed(true);
        }}
        aria-disabled={busy}
        onClick={() => {
          if (busy) return;
          touched.current = true;
          setDismissed(false);
          setShow(false);
          advance();
        }}
        className="flex h-11 items-center rounded-full border border-amber-100/30 bg-slate-950/85 text-amber-100 shadow-md hover:border-amber-100/70 hover:bg-slate-900 focus-visible:ring-2 focus-visible:ring-amber-200 aria-disabled:cursor-wait aria-disabled:text-amber-100/50"
      >
        <span
          aria-hidden
          className="horizon-caption grid"
        >
          <span className="overflow-hidden whitespace-nowrap text-xs text-amber-50">
            <span className="pl-4">{show || error ? caption : scenes[phase].name}</span>
          </span>
        </span>
        <svg
          className="mx-[9px] shrink-0"
          width="24"
          height="24"
          viewBox="0 0 16 16"
          aria-hidden
          shapeRendering="crispEdges"
        >
          <path
            d={glyph}
            fill="currentColor"
            fillRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
