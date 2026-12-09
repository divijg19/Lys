// Vitest + Testing Library DOM matchers auto-registration
// For Vitest, importing this side-effect module wires up extended matchers (toBeInTheDocument, etc.)
import "@testing-library/jest-dom/vitest";
import React from "react";
import { vi } from "vitest";

// React only enables act() warnings when this flag says the environment supports it. jsdom sets
// it through the testing library; happy-dom does not, so it is declared explicitly.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// happy-dom implements the Web Animations API, and cancelling an animation rejects its
// `finished` promise with an AbortError. motion-dom cancels animations on unmount without
// handling that rejection, so the run ends with dozens of unhandled errors. Motion components
// are mocked in tests anyway; a no-op Animation keeps the teardown quiet without hiding anything.
if (typeof Element !== "undefined" && "animate" in Element.prototype) {
  Element.prototype.animate = () =>
    ({
      currentTime: 0,
      playbackRate: 1,
      onfinish: null,
      finished: Promise.resolve(),
      cancel() {},
      finish() {},
      play() {},
      pause() {},
      addEventListener() {},
      removeEventListener() {},
    }) as unknown as Animation;
}

// Mock IntersectionObserver for Framer Motion
class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.defineProperty(globalThis, "IntersectionObserver", {
  writable: true,
  configurable: true,
  value: IntersectionObserver,
});

// Mock HTMLCanvasElement.getContext for jsdom (it has none) so the canvas-backed scenes don't
// spam "Not implemented: HTMLCanvasElement's getContext() method" on every test.
if (typeof HTMLCanvasElement !== "undefined") {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    configurable: true,
    value: () => null,
  });
}

// Mock window.matchMedia for usePrefersReducedMotion.
//
// Force `reduce` to match so tests take the calm path deterministically, but answer
// `false` for every other query. Returning `true` unconditionally (the old behaviour)
// also matched e.g. `(prefers-color-scheme: dark)` and any future media query, silently
// mis-testing anything that branches on it.
if (typeof window !== "undefined") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: /prefers-reduced-motion\s*:\s*reduce/.test(query),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

// Lightweight framer-motion mock to eliminate animation delays during tests
// Only patch if not already provided (avoid interfering with other test utilities)
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const fm = require("framer-motion");
  if (fm && !fm.__patchedForTests) {
    type GenericProps = Record<string, unknown>;
    // Minimal motion-like record; value is any React component accepting arbitrary props
    type MotionComponent = React.ComponentType<Record<string, unknown>>;
    type MotionLike = Record<string | symbol, MotionComponent>;
    const NoMotion =
      <P extends GenericProps>(Component: React.ComponentType<P>) =>
      (props: P) =>
        React.createElement(Component, { ...props });
    const instantTransition = { transition: { duration: 0 } } as const;
    const motionProxy: MotionLike = new Proxy((fm.motion || {}) as MotionLike, {
      // Return a passthrough component for any motion.* tag
      get(target, key: string | symbol) {
        const Tag: MotionComponent | string = (target as MotionLike)[key] || (key as string);
        return (props: GenericProps) => React.createElement(Tag as MotionComponent, { ...props });
      },
    });
    Object.assign(fm, {
      // `m` is the lazy component the app uses; it needs a LazyMotion provider in real use,
      // which the passthrough mock removes the need for.
      m: motionProxy,
      motion: motionProxy,
      AnimatePresence: ({ children }: { children?: React.ReactNode }) =>
        React.createElement(React.Fragment, null, children),
      __patchedForTests: true,
    });
    // Provide a helper to strip animation props (optional usage)
    (global as unknown as Record<string, unknown>).__NO_MOTION__ = NoMotion;
    (global as unknown as Record<string, unknown>).__INSTANT_TRANSITION__ = instantTransition;
  }
} catch {
  // ignore if framer-motion not resolvable in a subset of tests
}

// Mock next/image to a plain img to bypass Next.js loader logic during tests (ESM-safe)
vi.mock("next/image", () => {
  return {
    __esModule: true,
    default: (
      props: React.ImgHTMLAttributes<HTMLImageElement> & {
        fill?: boolean;
        priority?: boolean;
        quality?: number;
        placeholder?: string;
        blurDataURL?: string;
        loader?: unknown;
        unoptimized?: boolean;
        fetchPriority?: string;
      }
    ) => {
      const {
        fill: _fill,
        priority: _priority,
        quality: _quality,
        placeholder: _placeholder,
        blurDataURL: _blurDataURL,
        loader: _loader,
        unoptimized: _unoptimized,
        fetchPriority: _fetchPriority,
        ...imgProps
      } = props;
      return React.createElement("img", { ...imgProps });
    },
  };
});
