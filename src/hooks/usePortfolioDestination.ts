"use client";

import { useCallback, useRef, useState } from "react";
import type { Portfolio } from "@/lib/portfolios";

/**
 * Resolves which URL a portfolio entry should link to.
 *
 * The canonical route is preferred. The fallback is used only when that route has been probed
 * and found unreachable -- and the probe runs on intent (hover, focus, touch), never on page
 * load, so the switcher costs no network requests until someone aims at it.
 *
 * Nothing here blocks navigation: the anchor's `href` is simply updated before the click, and
 * the browser performs a normal same-tab navigation. If the probe has not finished, the
 * canonical URL is followed.
 */

const CACHE_TTL_MS = 5 * 60_000;
const PROBE_TIMEOUT_MS = 1500;
const STORAGE_PREFIX = "portfolio-route:";

type Availability = "unknown" | "available" | "unavailable";

const memory = new Map<string, { value: Availability; at: number }>();

/** Clears the in-memory probe cache (the session cache is separate). Used by tests. */
export function clearPortfolioProbeCache() {
  memory.clear();
}

function readCached(href: string): Availability | null {
  const now = Date.now();
  const fromMemory = memory.get(href);
  if (fromMemory && now - fromMemory.at < CACHE_TTL_MS) return fromMemory.value;
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + href);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { value: Availability; at: number };
    if (now - parsed.at >= CACHE_TTL_MS) return null;
    memory.set(href, parsed);
    return parsed.value;
  } catch {
    // Storage can be unavailable (private mode, disabled cookies); the in-memory cache suffices.
    return null;
  }
}

function writeCached(href: string, value: Availability) {
  const entry = { value, at: Date.now() };
  memory.set(href, entry);
  try {
    sessionStorage.setItem(STORAGE_PREFIX + href, JSON.stringify(entry));
  } catch {
    // Ignore storage failures.
  }
}

/**
 * Statuses that mean "the canonical route is not there right now".
 *
 * Anything else counts as reachable, including a 405 from a server that does not answer HEAD:
 * the point is to avoid a fallback for a route that exists.
 */
const UNAVAILABLE_STATUSES = new Set([404, 500, 502, 503, 504]);

function isUnavailable(status: number): boolean {
  return UNAVAILABLE_STATUSES.has(status);
}

export function usePortfolioDestination(portfolio: Portfolio): {
  href: string;
  onIntent: () => void;
} {
  const [availability, setAvailability] = useState<Availability>("unknown");
  const probing = useRef(false);

  const onIntent = useCallback(() => {
    if (!portfolio.fallback || probing.current) return;

    const cached = readCached(portfolio.href);
    if (cached) {
      setAvailability(cached);
      return;
    }

    probing.current = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

    /*
     * Probe the same route on the current origin, not the canonical one.
     *
     * On a preview deployment the canonical host is cross-origin: the HEAD gets an opaque
     * response with status 0, which counts as reachable, so the fallback could never engage.
     * The path is identical in production, and navigation still uses the absolute href.
     */
    const canonical = new URL(portfolio.href);
    const probeTarget = canonical.pathname + canonical.search;

    fetch(probeTarget, {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store",
      redirect: "follow",
    })
      .then((response) => {
        const value: Availability = isUnavailable(response.status) ? "unavailable" : "available";
        writeCached(portfolio.href, value);
        setAvailability(value);
      })
      .catch(() => {
        // Network failure or timeout: the canonical route did not answer.
        writeCached(portfolio.href, "unavailable");
        setAvailability("unavailable");
      })
      .finally(() => {
        clearTimeout(timeout);
        probing.current = false;
      });
  }, [portfolio]);

  const href =
    availability === "unavailable" && portfolio.fallback ? portfolio.fallback : portfolio.href;

  return { href, onIntent };
}
