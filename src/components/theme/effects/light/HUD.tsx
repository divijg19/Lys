import { Eye, Orbit } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isBackground } from "@/lib/interactionSurface";
import { isScrollLocked } from "@/lib/scrollLock";
import { pick, reading, type Target } from "./survey";

export function PerspectiveToggle({ third, toggle }: { third: boolean; toggle: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const nav = document.querySelector('header > nav[aria-label="Main navigation"]');
    const control = button.current;
    if (!nav || !control) return;
    const position = () => {
      const fits = (window.innerWidth - nav.clientWidth) / 2 > control.offsetWidth + 32;
      control.style.top = `max(env(safe-area-inset-top), ${fits ? 16 : nav.clientHeight + 26}px)`;
    };
    const observer = new ResizeObserver(position);
    observer.observe(nav);
    observer.observe(control);
    window.addEventListener("resize", position);
    position();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", position);
    };
  }, []);
  const Icon = third ? Orbit : Eye;
  return createPortal(
    <button
      ref={button}
      type="button"
      aria-label="Third-person view"
      aria-pressed={third}
      onClick={toggle}
      className="fixed right-[max(1rem,env(safe-area-inset-right))] top-24 z-30 flex items-center gap-2 min-h-11 min-w-11 rounded-full border border-border/40 bg-background/95 px-3 font-medium text-slate-700 text-xs tracking-wide shadow-sm hover:bg-muted focus-visible:ring-2"
      data-perspective={third ? "third" : "first"}
    >
      <Icon
        size={16}
        strokeWidth={1.5}
        aria-hidden
      />
      <span aria-hidden="true">
        <span className="md:hidden">{third ? "3P" : "1P"}</span>
        <span className="hidden md:inline">{third ? "Observer" : "First person"}</span>
      </span>
    </button>,
    document.body
  );
}

export function Inspection({ targets }: { targets: Target[] }) {
  const [selected, select] = useState<Target>();
  useEffect(() => {
    const events = new AbortController();
    const opts = { passive: true, signal: events.signal };
    const clear = () => select(undefined);
    clear();
    function point(e: PointerEvent) {
      if (
        !e.isPrimary ||
        !isBackground(e.target) ||
        isScrollLocked() ||
        document.querySelector("[data-lost]")
      )
        return clear();
      select(pick(targets, e.clientX, e.clientY, e.pointerType === "touch" ? 22 : 6));
    }
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "touch") point(e);
      },
      opts
    );
    window.addEventListener("pointerup", point, opts);
    window.addEventListener(
      "pointerout",
      (e) => {
        if (e.pointerType !== "touch" && !e.relatedTarget) clear();
      },
      opts
    );
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") clear();
      },
      opts
    );
    // A background tap focuses <main> after pointerup. Keep that reading open.
    window.addEventListener(
      "focusin",
      (e) => {
        if (!isBackground(e.target)) clear();
      },
      opts
    );
    for (const name of ["scroll", "blur", "resize", "pointercancel"])
      window.addEventListener(name, clear, opts);
    document.addEventListener("webglcontextlost", clear, { capture: true, signal: events.signal });
    return () => events.abort();
  }, [targets]);
  const cycle = (step: number) => {
    const i = selected ? targets.indexOf(selected) : step > 0 ? -1 : 0;
    select(targets[(i + step + targets.length) % targets.length]);
  };
  return createPortal(
    <>
      <button
        type="button"
        className="sr-only focus:not-sr-only focus:fixed focus:top-24 focus:left-3 focus:z-40 focus:bg-white focus:p-2 focus:text-slate-900"
        onClick={() => cycle(1)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            cycle(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        Inspect next object
      </button>
      <div
        role="status"
        className="pointer-events-none fixed inset-0 z-20"
      >
        {selected && (
          <Readout
            key={selected.id}
            target={selected}
          />
        )}
      </div>
    </>,
    document.body
  );
}

function Readout({ target }: { target: Target }) {
  const { title, kind, rows, note, peak, lines } = reading(target);
  const { x, y } = target;
  const w = Math.max(18, target.width + 10),
    h = Math.max(18, target.height + 10);
  const width = Math.min(232, innerWidth - 24);
  const right = x < innerWidth / 2;
  const gap = 48 + w / 2;
  const left = Math.max(12, Math.min(innerWidth - width - 12, right ? x + gap : x - gap - width));
  const side = left > x + w / 2 || left + width < x - w / 2;
  const top = Math.max(
    innerHeight > 480 ? 128 : 12,
    Math.min(
      innerHeight - (innerHeight > 480 ? 300 : 245),
      side ? y - 82 : y < innerHeight / 2 ? y + h / 2 + 32 : y - h / 2 - 265
    )
  );
  const endX = right ? left : left + width;
  const endY = top + 28;
  return (
    <div
      data-inspection={target.id}
      className="animate-fade-in"
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full"
        fill="none"
        stroke="#7561ab"
      >
        <path
          d={`M${x} ${y} L${endX + (right ? -18 : 18)} ${endY} H${endX}`}
          opacity=".64"
        />
        <rect
          x={x - w / 2}
          y={y - h / 2}
          width={w}
          height={h}
          fill="#9372eb"
          fillOpacity=".09"
          strokeDasharray={`5 ${w - 10} 10 ${h - 10} 10 ${w - 10} 10 ${h - 10} 5`}
        />
      </svg>
      <div
        style={{ left, top, width }}
        className="absolute rounded-xl border border-violet-200/80 bg-white p-3 text-slate-800 shadow-lg shadow-violet-950/10"
      >
        <div className="font-mono text-[10px] uppercase tracking-widest text-violet-700">
          {kind}
        </div>
        <strong className="text-base">{title}</strong>
        {lines && (
          <svg
            aria-hidden="true"
            viewBox="0 0 200 14"
            className="mt-1 w-full rounded-sm bg-slate-900"
          >
            {lines.map((line) => (
              <path
                key={line}
                d={`M${line * 200} 0v14`}
                stroke={`hsl(${270 * (1 - line)} 95% 75%)`}
                opacity={0.35 + line * 0.55}
              />
            ))}
            <path
              d={`M${((peak - 385) / 355) * 198 + 1} 0v14`}
              stroke="white"
              strokeWidth={2}
            />
          </svg>
        )}
        <dl className="my-2 border-y border-slate-200 py-1 font-mono text-[11px] leading-4">
          {Object.entries(rows).map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between"
            >
              <dt className="text-slate-600">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs leading-4">{note}</p>
      </div>
    </div>
  );
}
