import assert from "node:assert/strict";
import { chromium } from "playwright";
import { greetingForPhase, phases } from "../src/lib/day";

const browser = await chromium.launch({ args: ["--disable-webgl"] });
try {
  const page = await browser.newPage({
    timezoneId: "Asia/Kolkata",
    viewport: { width: 1280, height: 720 },
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const loaded = new Set<string>();
  page.on("response", (response) => {
    if (response.url().includes("/themes/horizon/")) loaded.add(response.url());
  });
  await page.addInitScript(() => localStorage.setItem("Lys", "horizon"));
  const clock = async (minutes: number) => {
    await page.clock.setFixedTime(new Date(Date.UTC(2026, 0, 1, 0, minutes - 330)));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  };
  await clock(120);
  await page.goto(process.env.BASE_URL || "http://localhost:3000");
  const scene = page.locator("canvas[data-day-phase]");
  const pixels = () => scene.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  const check = async (index: number) => {
    const phase = phases[index];
    await page.locator(`canvas[data-day-phase="${phase}"]`).waitFor();
    await page.getByText(greetingForPhase(phase), { exact: true }).first().waitFor();
    await page.waitForFunction(
      () =>
        document
          .querySelector<HTMLCanvasElement>("canvas[data-day-phase]")
          ?.getContext("2d")
          ?.getImageData(160, 220, 1, 1).data[3] === 255
    );
  };
  await check(0);
  assert.equal(loaded.size, 2, "only active art should load");
  const control = page.locator("[data-horizon-control] button");
  const idle = page.locator('[data-horizon-control] button[aria-disabled="false"]');
  await idle.waitFor();
  const icon = control.locator("svg");
  const anchor = await icon.boundingBox();
  const pill = control.locator(".horizon-caption");
  assert.equal((await control.boundingBox())?.width, 44);
  await control.hover();
  await page.waitForFunction(
    () => (document.querySelector(".horizon-caption")?.getBoundingClientRect().width ?? 0) > 60
  );
  assert.equal(await pill.textContent(), "The Last Train");
  assert.deepEqual(await icon.boundingBox(), anchor);
  await control.press("Escape");
  await page.waitForFunction(
    () => document.querySelector(".horizon-caption")?.getBoundingClientRect().width === 0
  );
  await page.route("**/horizon/early-morning.webp", (route) => route.abort(), { times: 1 });
  await control.click();
  await page.getByRole("button", { name: "Retry scene" }).waitFor();
  await check(0);
  await control.press("Enter");
  await page.locator('[data-horizon-control] button[aria-disabled="true"]').waitFor();
  await control.press("Space");
  await idle.waitFor();
  assert.equal(await scene.getAttribute("data-day-phase"), "early-morning");
  assert.equal(await pill.textContent(), "The Old Crossing · 06:32");
  await page.getByText(greetingForPhase("late-night"), { exact: true }).first().waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("html[data-reduce-motion]").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(
    () => document.querySelector("canvas[data-day-phase]")?.getAttribute("height") === "648"
  );
  assert.equal(
    await scene.getAttribute("data-day-phase"),
    "early-morning",
    "motion preferences must retain the preview"
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.reload();
  await check(0);
  await page.clock.setFixedTime(new Date(Date.UTC(2026, 0, 1, 0, 240 - 330)));
  await page.locator('[data-horizon-control] button[aria-disabled="true"]').waitFor();
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await check(1);
  await idle.waitFor();
  for (const [i, phase] of phases.entries()) {
    if (i === 3) await page.setViewportSize({ width: 390, height: 844 });
    await clock(i * 240 + 120);
    await check(i);
    const frame = await pixels();
    await page.waitForTimeout(240);
    assert.ok((await pixels()) !== frame, `${phase} should move`);
    assert.ok([...loaded].some((url) => url.endsWith(`/horizon/${phase}.webp`)));
    if (process.env.CAPTURE_DIR)
      await page.screenshot({ path: `${process.env.CAPTURE_DIR}/${phase}.png` });
    console.log(`${phase}: greeting, loaded pixels and motion OK`);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("html[data-reduce-motion]").waitFor();
  await page.waitForTimeout(150);
  const still = await pixels();
  await page.waitForTimeout(250);
  assert.ok((await pixels()) === still, "reduced scene must hold");
  assert.equal(await scene.evaluate((node: HTMLCanvasElement) => node.height), 648);
  for (const phase of phases) {
    if (phase === "night")
      assert.equal(await control.getAttribute("aria-label"), "Return to local time");
    await control.click();
    await idle.waitFor();
    assert.equal(await scene.getAttribute("data-day-phase"), phase);
  }
  await control.click();
  await idle.waitFor();
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const name of ["Dark", "Horizon"]) {
    await page.getByRole("button", { name: /Current theme:/ }).press("Enter");
    await page.getByRole("menuitem", { name, exact: true }).click();
    await page.locator(`html[data-theme="${name.toLowerCase()}"]`).waitFor();
    if (name === "Dark") await control.waitFor({ state: "detached" });
  }
  await check(5);
  for (let i = 0; i < 6; i++) {
    await clock(i * 240 - 1);
    await check((i + 5) % 6);
    const before = await pixels();
    await clock(i * 240);
    await check(i);
    assert.ok((await pixels()) !== before, "transition must progress across boundary");
  }
  await page.evaluate(() => document.documentElement.setAttribute("data-low-data", "true"));
  await scene.waitFor({ state: "detached" });
  assert.deepEqual(errors, []);
  console.log("All boundaries, reduced motion, low data and WebGL-free rendering OK");
} finally {
  await browser.close();
}
