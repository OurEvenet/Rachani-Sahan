// Renders the generated artwork to high-resolution images in public/art.
//   npm run art            (all pieces)
//   npm run art -- map     (just one)
// Needs Playwright with Chromium, and Python with Pillow for the WebP step.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // global install in CI images, or npx playwright
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { FONTS } from "./lib.mjs";
import * as M from "./map.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "public/art");
const TMP = path.join(ROOT, ".art-tmp");
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });

const RUNE = { A: "ᚪ", B: "ᛒ", C: "ᚳ", D: "ᛞ", E: "ᛖ", F: "ᚠ", G: "ᚷ", H: "ᚻ", I: "ᛁ", J: "ᛄ", K: "ᚳ", L: "ᛚ", M: "ᛗ", N: "ᚾ", O: "ᚩ", P: "ᛈ", Q: "ᚳ", R: "ᚱ", S: "ᛋ", T: "ᛏ", U: "ᚢ", V: "ᚠ", W: "ᚹ", X: "ᛉ", Y: "ᚣ", Z: "ᛉ" };
const runes = (s) => s.toUpperCase().replace(/[A-Z]/g, (c) => RUNE[c]).replace(/[^ᚠ-ᛪ]+/g, " ᛫ ");

const pieces = {
  map: async () => ({
    w: M.W, h: M.H, scale: 2.4, quality: 90,
    svg: `<defs>${M.MAP_DEFS}</defs><style>${M.MAP_STYLE}</style>${M.map()}${M.frame(runes("Sahan and Rachani the first of August two thousand twenty seven "))}`,
    out: "map-full",
    after: () => {
      writeFileSync(path.join(ROOT, "components/mapRoute.json"), JSON.stringify({ w: M.W, h: M.H, d: M.routePath(), venue: M.ROUTE.at(-1) }));
      // a lighter copy for the page; the full one opens when the map is tapped
      execFileSync("python3", ["-c", `from PIL import Image
Image.open(${JSON.stringify(path.join(OUT, "map-full.webp"))}).resize((1800, 1380), Image.LANCZOS).save(${JSON.stringify(path.join(OUT, "map.webp"))}, "WEBP", quality=86, method=6)`]);
    }
  })
};

const only = process.argv.slice(2);
const browser = await chromium.launch();
for (const [name, make] of Object.entries(pieces)) {
  if (only.length && !only.includes(name)) continue;
  const t = Date.now();
  const { w, h, scale, quality, svg, alpha, after, out = name } = await make();
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>html,body{margin:0;background:transparent}svg{display:block}</style></head>
    <body><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg></body></html>`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const png = path.join(TMP, `${name}.png`);
  await page.screenshot({ path: png, omitBackground: !!alpha, clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
  execFileSync("python3", ["-c", `
from PIL import Image
im = Image.open(${JSON.stringify(png)})
im = im.convert("RGBA" if ${alpha ? "True" : "False"} else "RGB")
im.save(${JSON.stringify(path.join(OUT, out + ".webp"))}, "WEBP", quality=${quality}, method=6${alpha ? ", exact=True" : ""})
print(im.size)`], { stdio: "inherit" });
  after?.();
  console.log(`${name}: ${svg.length.toLocaleString()} bytes of SVG, ${Date.now() - t} ms`);
}
await browser.close();
