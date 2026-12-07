/**
 * A postcard's printable card (5 x 7 inches, 300 dots per inch) with the demo's details, from the local page (next dev must be running).
 *   node scripts/postcard-print.mjs <slug> [child's name]
 * A host's own details: the "Download PDF" button of their published invitation makes the same card.
 */
import fs from "node:fs";
import { PDFDocument } from "pdf-lib";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const [slug, name] = process.argv.slice(2);
if (!slug) throw new Error("use: node scripts/postcard-print.mjs <slug> [name]");
const browser = await puppeteer.launch({ executablePath: process.env.PDF_CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 500, height: 700, deviceScaleFactor: 3 });
await page.goto(`http://localhost:3000/dev-postcard?d=${slug}&s=print${name ? `&n=${encodeURIComponent(name)}` : ""}`, { waitUntil: "networkidle0" });
await page.addStyleTag({ content: "nextjs-portal,.music-btn{display:none!important}" });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 1200));
const jpg = await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 94, chromaSubsampling: "4:4:4" }).withMetadata({ density: 300 }).toBuffer();
await browser.close();

const doc = await PDFDocument.create();
doc.setTitle(`${slug} - printable card 5 x 7`);
doc.addPage([360, 504]).drawImage(await doc.embedJpg(jpg), { x: 0, y: 0, width: 360, height: 504 });
fs.mkdirSync("print", { recursive: true });
fs.writeFileSync(`print/${slug}-5x7.pdf`, await doc.save());
fs.writeFileSync(`print/${slug}-5x7.jpg`, jpg);
console.log(`print/${slug}-5x7.pdf  (picture: print/${slug}-5x7.jpg, 1500 x 2100)`);
