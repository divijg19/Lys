import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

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
  return createPortal(
    <button
      ref={button}
      type="button"
      aria-label="Third-person view"
      aria-pressed={third}
      onClick={toggle}
      className="fixed right-[max(1rem,env(safe-area-inset-right))] top-24 z-30 min-h-11 min-w-11 rounded-full border border-border/40 bg-background/95 px-3 font-mono text-foreground text-xs shadow-sm hover:bg-muted focus-visible:ring-2"
      data-perspective={third ? "third" : "first"}
    >
      <span aria-hidden="true">
        {third ? "3" : "1"}
        <span className="md:hidden">P</span>
        <span className="hidden md:inline">{third ? "rd" : "st"} person</span> ⇄
      </span>
    </button>,
    document.body
  );
}
