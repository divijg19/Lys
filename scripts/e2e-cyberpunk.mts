import assert from "node:assert/strict";
import { chromium } from "playwright";

// Exercise the live shader programs and the resulting document layout together.
// The unit suite can verify the path but has no WebGL or browser layout engine.
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /shader|webgl/i.test(message.text()))
      errors.push(message.text());
  });
  await page.addInitScript(() => localStorage.setItem("Lys", "cyberpunk"));
  await page.goto(process.env.BASE_URL || "http://localhost:3000");
  const canvas = page.locator("[data-night-city] canvas");
  await canvas.waitFor();
  await page.waitForSelector("[data-vista]:visible");
  const contact = page.locator('[data-section="contact"]');
  await contact.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await contact.locator("textarea").waitFor();
  const panel = await contact
    .locator(".shadow-card")
    .first()
    .evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.boxShadow, style.backgroundColor];
    });
  assert.equal(panel[0], "none");
  assert.match(panel[1], /^rgba/);
  for (const [width, height] of [
    [1280, 800],
    [390, 844],
    [768, 1024],
    [2560, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })
    );
    await page.waitForFunction(() => {
      const layer = document.querySelector<HTMLElement>("[data-night-city]");
      const opacity = layer?.style.getPropertyValue("--city-scrim");
      return opacity && Number(opacity) < 0.1;
    });
    // The section itself has 4rem of padding and a 24px entrance transform.
    // Measure the visible grid, including the form and its confirmation state.
    const bottom = await page
      .locator('[data-section="contact"] > div')
      .evaluate((el) => el.getBoundingClientRect().bottom);
    assert.ok(bottom <= 1, `Contact still covers ${bottom}px at ${width}x${height}`);
    assert.equal(await canvas.count(), 1);
    console.log(`${width}x${height}: clear overlook`);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector("[data-vista]", { state: "hidden" });
  assert.equal(await canvas.count(), 1);
  await page.evaluate(() => document.documentElement.setAttribute("data-low-data", "true"));
  await canvas.waitFor({ state: "detached" });
  assert.equal(await page.locator("[data-vista]:visible").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Reduced motion and low data remove the scenic scroll range.");
} finally {
  await browser.close();
}
