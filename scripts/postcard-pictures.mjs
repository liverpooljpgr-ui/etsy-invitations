/**
 * Makes a postcard's small cover pictures and its link-preview card from the local page (next dev must be running).
 *   node scripts/postcard-pictures.mjs <slug>
 * The file names are the ones in the design file (thumb, shareCard).
 */
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const slug = process.argv[2];
if (!slug) throw new Error("use: node scripts/postcard-pictures.mjs <slug>");
const chrome = process.env.PDF_CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage();

const shot = async (screen) => {
  await page.setViewport({ width: 390, height: 800, deviceScaleFactor: 2 });
  await page.goto(`http://localhost:3000/dev-postcard?d=${slug}&s=${screen}`, { waitUntil: "networkidle0" });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ type: "png" });
};
const front = await shot("street");
const cover = await shot("cover");
const files = await page.evaluate(() => ({ ...document.getElementById("pc-files")?.dataset }));
const backdrop = await page.evaluate(() => getComputedStyle(document.querySelector(".pc")).getPropertyValue("--backdrop").trim());
await browser.close();
if (!files.thumb || !files.share) throw new Error("no such postcard: is the slug right?");

await sharp(front).resize(400).webp({ quality: 84 }).toFile(`public${files.thumb}`);
await sharp(front).resize(300, 533, { fit: "cover", position: "top" }).webp({ quality: 84 }).toFile(`public/demo-thumbs/${slug}.webp`);
// the link preview: the two sides next to each other (no names on the stamp side's title, only the sample child's)
const side = (img) => sharp(img).resize({ height: 560 }).toBuffer();
const [a, b] = await Promise.all([side(cover), side(front)]);
const w = (await sharp(a).metadata()).width;
await sharp({ create: { width: 1200, height: 630, channels: 3, background: backdrop } })
  .composite([{ input: a, left: 600 - w - 30, top: 35 }, { input: b, left: 630, top: 35 }])
  .jpeg({ quality: 86 })
  .toFile(`public${files.share}`);
console.log(`thumb: public${files.thumb}\ndemo thumb: public/demo-thumbs/${slug}.webp\nshare card: public${files.share}`);
