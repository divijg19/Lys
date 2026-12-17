import assert from "node:assert/strict";
import { chromium } from "playwright";
import sharp from "sharp";

const browser = await chromium.launch();
const url = process.env.BASE_URL || "http://localhost:3000";
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 620 }, hasTouch: true });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && /webgl|shader/i.test(message.text()))
      errors.push(message.text());
  });
  await page.addInitScript(() => {
    localStorage.Lys = "light";
  });
  await page.goto(url);
  const vista = page.locator("[data-vista]");
  const control = page.getByRole("button", { name: "Third-person view" });
  await vista.waitFor();
  await control.waitFor();
  for (const width of [320, 360, 390, 430, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 740 });
    await page.waitForFunction(() => {
      const a = document.querySelector("header > nav")?.getBoundingClientRect();
      const b = document.querySelector("[data-perspective]")?.getBoundingClientRect();
      const greeting = document
        .querySelector('[data-section="hero"] .min-h-lh')
        ?.getBoundingClientRect();
      return (
        a &&
        b &&
        greeting &&
        (b.bottom <= greeting.top || greeting.right <= b.left) &&
        b.height >= 44 &&
        b.right <= innerWidth &&
        (a.right <= b.left || a.bottom <= b.top)
      );
    });
  }
  console.log("Light: navigation clearance at eight widths");
  await page.setViewportSize({ width: 900, height: 620 });
  await control.press("Space");
  assert.equal(await control.getAttribute("aria-pressed"), "true");
  await control.press("Space");
  const end = () =>
    page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })
    );
  await end();
  await page.waitForFunction(
    () => document.documentElement.style.getPropertyValue("--vista") === "1"
  );
  // Verify rendered pixels: a white centre with a cool rim, then a dark hull in the same frame.
  const pixels = async () =>
    sharp(await page.screenshot({ clip: { x: 340, y: 200, width: 220, height: 220 } }))
      .greyscale()
      .raw()
      .toBuffer();
  async function expectFrame(name: string, matches: (image: Buffer) => boolean) {
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      if (matches(await pixels())) return;
      await page.waitForTimeout(150);
    }
    assert.fail(`${name} missing`);
  }
  await expectFrame(
    "White hole",
    (image) => image[110 * 220 + 110] > 251 && image.filter((x) => x < 220).length > 500
  );
  await control.click();
  await expectFrame("Ship", (image) => image.filter((x) => x < 110).length > 100);
  console.log("Light: both perspectives before and after expansion");
  async function choose(name: string) {
    await page.getByRole("button", { name: /Current theme:/ }).press("Enter");
    await page.getByRole("menuitem", { name, exact: true }).click();
    await page.locator(`html[data-theme="${name.toLowerCase()}"]`).waitFor();
    if (name === "Simple") {
      await vista.waitFor({ state: "hidden" });
      return;
    }
    await vista.waitFor();
    if (name !== "Mirage") await page.locator("canvas").waitFor();
    await page.waitForFunction(
      () => document.documentElement.scrollHeight - innerHeight - scrollY < 2
    );
    console.log(`${name}: Vista position preserved`);
  }
  await choose("Ethereal");
  // The canvas mounts before the lazy scene has installed its input handlers.
  await page.waitForFunction(() => {
    const gl = document.querySelector("canvas")?.getContext("webgl2");
    const program = gl?.getParameter(gl.CURRENT_PROGRAM);
    if (!gl || !program) return false;
    const clock = gl.getUniformLocation(program, "time");
    return clock && gl.getUniform(program, clock) > 0.12;
  });
  // Read the actual wave origins that reached the single rendering program.
  for (const [x, y] of [
    [145, 91],
    [640, 315],
    [310, 482],
  ]) {
    await page.touchscreen.tap(x, y);
    await page.waitForFunction(
      ([x, y]) => {
        const gl = document.querySelector("canvas")?.getContext("webgl2");
        const program = gl?.getParameter(gl.CURRENT_PROGRAM);
        if (!gl || !program) return false;
        for (let i = 0; i < 4; i++) {
          const loc = gl.getUniformLocation(program, `waves[${i}]`);
          if (!loc) continue;
          const wave = gl.getUniform(program, loc);
          if (
            Math.abs(wave[0] * innerWidth - x) < 1 &&
            Math.abs((1 - wave[1]) * innerHeight - y) < 1
          )
            return true;
        }
        return false;
      },
      [x, y]
    );
  }
  console.log("Ethereal: GPU wave origins match upper, middle and lower taps");
  for (const name of ["Dark", "Horizon", "Cyberpunk", "Mirage", "Simple"]) await choose(name);
  await page.locator("canvas").waitFor({ state: "detached" });
  const fallback = await browser.newPage();
  await fallback.addInitScript(() => {
    localStorage.Lys = "light";
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await fallback.goto(url);
  await fallback.getByRole("button", { name: /Current theme: Light/ }).waitFor();
  assert.equal(await fallback.locator("[data-vista]:visible,canvas,[data-perspective]").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Simple and unavailable WebGL: no scenic range or canvas");
} finally {
  await browser.close();
}
