import assert from "node:assert/strict";
import { chromium } from "playwright";
import sharp from "sharp";

declare global {
  interface Window {
    readUniform: (name: string, index?: number) => number[];
    draws: number;
  }
}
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
    // Several programs share one context. Record their real GPU uniform locations
    // without adding test-only state to the shipped scenes.
    const proto = WebGL2RenderingContext.prototype;
    const locate = proto.getUniformLocation;
    const bindings = new Map<string, { gl: WebGL2RenderingContext; program: WebGLProgram }>();
    proto.getUniformLocation = function (program, name) {
      const loc = locate.call(this, program, name);
      if (loc) bindings.set(name.split("[")[0], { gl: this, program });
      return loc;
    };
    window.readUniform = (name, index = 0) => {
      const entry = bindings.get(name);
      if (!entry) return [];
      const { gl, program } = entry;
      if (!gl.isProgram(program)) return [];
      const location = locate.call(gl, program, `${name}[${index}]`);
      return location ? Array.from(gl.getUniform(program, location)) : [];
    };
    window.draws = 0;
    // The non-indexed icosahedron batch draws once for every Light frame.
    const draw = proto.drawArraysInstanced;
    proto.drawArraysInstanced = function (...args) {
      window.draws++;
      return draw.apply(this, args);
    };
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
  // Verify rendered pixels: a white centre with a black horizon, then a dark hull in the same frame.
  const pixels = async () =>
    sharp(await page.screenshot({ clip: { x: 340, y: 200, width: 220, height: 220 } }))
      .greyscale()
      .raw()
      .toBuffer();
  async function expectFrame(name: string, matches: (image: Buffer) => boolean) {
    const deadline = Date.now() + 32000;
    while (Date.now() < deadline) {
      if (matches(await pixels())) return;
      await page.waitForTimeout(150);
    }
    assert.fail(`${name} missing`);
  }
  await expectFrame(
    "White hole",
    (image) => image[110 * 220 + 110] > 251 && image.filter((x) => x < 50).length > 3500
  );
  await page.evaluate(() => scrollBy({ top: -innerHeight * 0.23, behavior: "instant" }));
  await expectFrame("Silver debris after leaving the Vista", (image) =>
    image.every((x) => x > 110)
  );
  await end();
  await expectFrame("Returning horizon", (image) => image.filter((x) => x < 50).length > 3500);
  await control.click();
  await expectFrame("Ship", (image) => image.filter((x) => x < 110).length > 100);
  await page.waitForTimeout(1300);
  const frozen = await page.evaluate(() => window.draws);
  assert.ok(frozen > 0, "Expected an instanced shard draw before checking idle rendering");
  const panel = page.locator("[data-inspection]");
  await page.mouse.move(450, 310);
  await panel.getByText("LYS–01").waitFor();
  const inspect = page.getByRole("button", { name: "Inspect next object" });
  await inspect.press("Enter");
  await inspect.press("ArrowRight");
  await panel.getByText("Spectral peak").waitFor();
  const first = await panel.textContent();
  await inspect.press("ArrowRight");
  assert.notEqual(await panel.textContent(), first);
  await inspect.press("ArrowLeft");
  assert.equal(await panel.textContent(), first);
  const box = await panel.locator("rect").boundingBox();
  assert.ok(box);
  await inspect.press("Escape");
  await panel.waitFor({ state: "detached" });
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await panel.getByText("Spectral peak").waitFor();
  assert.equal(await panel.textContent(), first);
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => window.draws), frozen, "Observer still drawing frames");
  console.log(
    "Light: horizon, static observer, ship hover and repeatable keyboard/touch shard scans verified"
  );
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
  await page.waitForFunction(() => window.readUniform("spirit", 3)[0] > 0.8);
  for (const [x, y] of [
    [72, 91],
    [820, 315],
    [64, 482],
  ]) {
    await page.touchscreen.tap(x, y);
    await page.waitForFunction(
      ([x, y]) => {
        for (let i = 0; i < 8; i++) {
          const wave = window.readUniform("waves", i);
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
  const tapFish = async () => {
    const [x, y] = await page.evaluate(() => window.readUniform("fish"));
    await page.touchscreen.tap(x * 900, (1 - y) * 620);
  };
  await tapFish();
  await page.waitForFunction(() => window.readUniform("spirit")[2] > 0.45);
  await page.waitForFunction(() => window.readUniform("spirit")[2] === 0);
  await tapFish();
  await page.waitForFunction(() => window.readUniform("spirit")[3] === 1);
  await page.waitForFunction(() => window.readUniform("spirit")[0] === 0);
  assert.ok(await page.evaluate(() => window.readUniform("spirit", 1)[0] > 0.8));
  const koiAction = page.getByRole("button", { name: "Call a koi" });
  const backOut = async (fraction: number) => {
    await page.evaluate((fraction) => {
      window.scrollBy({ top: -innerHeight * fraction, behavior: "instant" });
    }, fraction);
    await koiAction.waitFor({ state: "detached" });
    await end();
    await koiAction.waitFor();
  };
  await backOut(0.2);
  assert.equal(await page.evaluate(() => window.readUniform("spirit")[0]), 0);
  await backOut(0.8);
  await page.waitForFunction(() => window.readUniform("spirit")[0] > 0.8);
  await koiAction.press("Enter");
  await page.waitForFunction(() => window.readUniform("spirit")[2] > 0.4);
  console.log("Ethereal: tap alignment, leaps, departure, visit reset and keyboard verified");
  await choose("Dark");
  await page.waitForFunction(() => window.readUniform("bursts").length === 4);
  // Find a bright star in the centre region, avoiding controls and the footer.
  async function locateStar() {
    const image = await pixels();
    const index = image.indexOf(Math.max(...image));
    assert.ok(image[index] > 100);
    return { x: 340 + (index % 220), y: 200 + Math.floor(index / 220) };
  }
  const burstAction = page.getByRole("button", { name: "Burst nearest star" });
  await page.evaluate(() => scrollBy({ top: -innerHeight * 0.23, behavior: "instant" }));
  await burstAction.waitFor({ state: "detached" });
  const outside = await locateStar();
  await page.mouse.move(outside.x, outside.y);
  await page.mouse.down();
  await page.mouse.move(outside.x + 70, outside.y);
  await page.mouse.up();
  assert.ok(await page.evaluate(() => window.readUniform("trail")[2] >= 1));
  const tap = await locateStar();
  await page.touchscreen.tap(tap.x, tap.y);
  await page.waitForFunction(() => window.readUniform("bursts")[2] < 1);
  await end();
  await burstAction.waitFor();
  await page.waitForFunction(() => window.readUniform("bursts")[2] > 1.6);
  console.log("Dark: taps work outside the Vista, dragging stays inside");
  const star = await locateStar();
  await page.mouse.move(star.x, star.y);
  await page.mouse.down();
  await page.mouse.move(star.x + 80, star.y + 50, { steps: 4 });
  await page.waitForFunction(() => window.readUniform("trail")[2] < 0.25);
  await page.mouse.up();
  assert.ok(await page.evaluate(() => window.readUniform("bursts")[2] > 1));
  const next = await locateStar();
  await page.touchscreen.tap(next.x, next.y);
  await page.waitForFunction(() => window.readUniform("bursts", 1)[2] < 1);
  console.log("Dark: dragged a rendered star without bursting it, then tapped to destroy");
  const loss = await page.evaluateHandle(() =>
    document.querySelector("canvas")?.getContext("webgl2")?.getExtension("WEBGL_lose_context")
  );
  await loss.evaluate((ext) => ext?.loseContext());
  await vista.waitFor({ state: "hidden" });
  await loss.evaluate((ext) => ext?.restoreContext());
  await vista.waitFor();
  await end();
  await burstAction.press("Space");
  await page.waitForFunction(() => window.readUniform("bursts", 2)[2] < 1);
  console.log("Dark: context restored and keyboard burst rendered");
  for (const name of ["Horizon", "Cyberpunk", "Mirage", "Simple"]) await choose(name);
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
