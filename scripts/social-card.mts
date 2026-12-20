// Run from the repository root with `bun scripts/social-card.mts`.
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const mark = await readFile("src/app/icon.svg", "utf8");
const face = await readFile("src/app/fonts/Geist-Variable-latin.woff2", "base64");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
  });
  await page.setContent(`<style>
 @font-face{font-family:Geist;src:url(data:font/woff2;base64,${face})}
 body{margin:0;background:radial-gradient(ellipse at 50% 23%,#282636,#101325 46%,#070a14 85%);color:#fffaf1;font-family:Geist;text-align:center}
 svg{position:absolute;inset:0}
 .mark svg{top:79px;left:518px;width:164px;filter:drop-shadow(0 9px 12px #080910) drop-shadow(0 0 22px #f3b34d24)}
 h1{font-weight:560;font-size:92px;letter-spacing:-5px;margin:265px 0 0}
 p{font-size:33px;font-weight:380;color:#c6c9de;margin:0}
 small{display:block;font-size:21px;color:#e5c792;letter-spacing:2px;margin:77px 0 0}
 </style>
 <svg width="1200" height="630" viewBox="0 0 1200 630">
 <defs>
 <linearGradient id="metal" x2=".75" y2="1">
 <stop stop-color="#fff2c6"/><stop offset=".28" stop-color="#c58b42"/><stop offset=".49" stop-color="#fff2be"/><stop offset=".78" stop-color="#cb8838"/><stop offset="1" stop-color="#ffda88"/>
 </linearGradient>
 <linearGradient id="tide"><stop stop-color="#7e93e6"/><stop offset=".25" stop-color="#d7a864"/><stop offset=".4" stop-color="#221f38" stop-opacity="0"/></linearGradient>
 <g id="waves" fill="none" stroke="url(#tide)" stroke-width=".9">
 ${Array.from({ length: 65 }, (_, i) => `<path opacity="${0.7 - i * 0.008}" d="M-10 ${145 + i * 8} C 135 ${525 - i * 5}, 196 ${666 - i * 7}, 602 ${593 + i * 0.6}"/>`).join("")}
 </g></defs>
 <use href="#waves"/><use href="#waves" transform="translate(1200) scale(-1 1)"/>
 <g stroke="#d3af6b" fill="none" opacity=".42">
 <circle cx="600" cy="160" r="108" stroke-dasharray="1 6"/>
 <path d="M321 529H436M764 529H879"/>
 </g></svg>
 <div class="mark">${mark.replace("#e8c15a", "url(#metal)")}</div>
 <h1>Divij Ganjoo</h1><p>Software Developer</p><small>divijganjoo.me</small>`);
  await page.evaluate(() => document.fonts.ready);
  await sharp(await page.screenshot())
    .resize(1200, 630)
    .png({ compressionLevel: 9 })
    .toFile("public/og-image.png");
} finally {
  await browser.close();
}
