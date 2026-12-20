import { chromium } from "playwright";

const baseUrl: string = process.env.BASE_URL || "http://localhost:3000";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

try {
  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 30_000 });

  const title = await page.title();
  if (!title || !/Divij|Portfolio|Lys/i.test(title)) {
    throw new Error(`Unexpected page title: ${title}`);
  }

  const bodyVisible = await page.locator("body").isVisible();
  if (!bodyVisible) {
    throw new Error("Body is not visible.");
  }

  const hasMainOrNav =
    (await page.locator("main").count()) > 0 || (await page.locator("nav").count()) > 0;
  if (!hasMainOrNav) {
    throw new Error("Expected <main> or <nav> landmark on homepage.");
  }

  await page.goto(new URL("/projects", baseUrl).href);
  const cards = page.locator('main a[href^="/projects/"]');
  const routes = await cards.evaluateAll((nodes) =>
    Array.from(new Set(nodes.map((node) => node.getAttribute("href"))))
  );
  if (!routes.length) throw new Error("Missing project links");
  for (const route of routes) {
    if (!route) throw new Error("Empty project URL");
    await page.goto(new URL(route, baseUrl).href);
    const article = page.locator("main article");
    await article.locator("h1").waitFor({ state: "visible" });
    const text = await article.innerText();
    if (
      /(?:^|\n)\s*(?:---|(?:title|description|repository|tags|cover):|[{}]|\[object Object\])|@context|jsx-runtime/i.test(
        text
      )
    )
      throw new Error(`Visible project metadata in ${route}`);
    if (
      !(await article.locator(".prose h2").count()) ||
      !(await article.locator(".prose p").count())
    )
      throw new Error(`Missing project article in ${route}`);
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      if (await article.evaluate((el) => el.scrollWidth > el.clientWidth + 1))
        throw new Error(`Project overflow at ${width}px in ${route}`);
    }
  }
  console.log(`E2E smoke passed for ${baseUrl} and ${routes.length} project pages`);
} finally {
  await context.close();
  await browser.close();
}
