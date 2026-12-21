import { act, cleanup, render } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";

const originalMatchMedia = window.matchMedia;

/** Answer every media query as "motion allowed" -- the branch a normal browser takes. */
const allowMotion = () => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
};

/** Back to the suite default from `vitest.setup.ts`: reduced motion is forced. */
const forceReducedMotion = () => {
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
};

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  cleanup();
});

/** Accessible name: aria-label wins, exactly as it does for assistive tech. */
const name = (el: Element): string =>
  (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ");

function signature(root: HTMLElement): Record<string, string[]> {
  // `useId` values advance across renders within a test file, so map ids to their document
  // position. Pairing structure (label -> input) is preserved; absolute values are not compared.
  const idMap = new Map<string, string>();
  root.querySelectorAll("[id]").forEach((el, i) => {
    idMap.set((el as HTMLElement).id, `#${i}`);
  });
  const id = (raw: string | null): string => (raw ? (idMap.get(raw) ?? raw) : "-");
  const all = (sel: string) => Array.from(root.querySelectorAll(sel));

  return {
    headings: all("h1,h2,h3,h4,h5,h6").map(
      (el) => `${el.tagName.toLowerCase()}[${id(el.id)}]:${name(el)}`
    ),
    links: all("a").map(
      (el) => `${el.getAttribute("href")}|${name(el)}|${id(el.getAttribute("id"))}`
    ),
    buttons: all("button").map((el) => `${name(el)}|${id(el.id)}|${el.getAttribute("type") ?? ""}`),
    inputs: all("input,textarea,select").map(
      (el) =>
        `${el.tagName}|${el.getAttribute("name") ?? ""}|${el.getAttribute("type") ?? ""}|${el.getAttribute("placeholder") ?? ""}|${el.getAttribute("aria-label") ?? ""}|${id(el.id)}`
    ),
    labels: all("label").map((el) => `${name(el)}->${id(el.getAttribute("for"))}`),
    images: all("img").map((el) => `alt=${el.getAttribute("alt")}`),
    lists: all("ul,ol").map(
      (el) =>
        `${el.getAttribute("aria-label") ?? ""}:${Array.from(el.children)
          .map((li) => (li.textContent ?? "").trim())
          .join("|")}`
    ),
    sections: all("section").map(
      (el) =>
        `${el.getAttribute("data-section") ?? "-"}|${el.getAttribute("aria-label") ?? ""}|${id(el.getAttribute("id"))}`
    ),
  };
}

describe("section hydration", () => {
  for (const [name, element] of [
    ["About", <About key="About" />],
    [
      "Home About",
      <About
        key="Home About"
        headingAs="h2"
      />,
    ],
    ["Hero", <Hero key="Hero" />],
    ["Contact", <Contact key="Contact" />],
    ["Experience", <Experience key="Experience" />],
  ] as const) {
    it(`${name} keeps the server section and heading when motion is enabled`, async () => {
      forceReducedMotion();
      const plain = signature(render(element).container);
      cleanup();
      allowMotion();
      const container = document.createElement("div");
      container.innerHTML = renderToString(element);
      const section = container.querySelector("section");
      const heading = container.querySelector("h1,h2");
      expect(heading).toBeTruthy();
      const root = await act(async () => hydrateRoot(container, element));
      try {
        expect(container.querySelector("section")).toBe(section);
        expect(container.querySelector("h1,h2")).toBe(heading);
        expect(signature(container)).toEqual(plain);
      } finally {
        await act(async () => root.unmount());
      }
    });
  }
});
