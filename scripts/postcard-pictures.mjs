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
const files = await page.evaluate(() => ({ ...document.getElementById("pc-files")?.dataset }));
await browser.close();
if (!files.thumb || !files.share) throw new Error("no such postcard: is the slug right?");
const file = (address) => `public${address.split("?")[0]}`;

await sharp(front).resize(400).webp({ quality: 84 }).toFile(file(files.thumb));
await sharp(front).resize(300, 533, { fit: "cover", position: "top" }).webp({ quality: 84 }).toFile(`public/demo-thumbs/${slug}.webp`);

// the link preview: an airmail envelope with one picture on it
const c = JSON.parse(files.colors);
const W = 1200, H = 630, x = 70, y = 40, w = 1060, h = 550;
const stripes = Array.from({ length: 60 }, (_, i) => `<path d="M${i * 56 - 700} 700 l700 -700 h28 l-700 700z" fill="${i % 2 ? c.mark : c.accent}"/>`).join("");
const envelope = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><pattern id="dots" width="46" height="46" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="4" fill="#fff" fill-opacity=".34"/></pattern><clipPath id="env"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath></defs>
  <rect width="100%" height="100%" fill="${c.backdrop}"/><rect width="100%" height="100%" fill="url(#dots)"/>
  <rect x="${x}" y="${y + 10}" width="${w}" height="${h}" rx="26" fill="#000" fill-opacity=".14"/>
  <g clip-path="url(#env)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c.paper}"/>${stripes}<rect x="${x + 24}" y="${y + 24}" width="${w - 48}" height="${h - 48}" rx="10" fill="${c.paper}"/>
    <g fill="none" stroke="${c.ink}" stroke-opacity=".22" stroke-width="3" stroke-linejoin="round">
      <path d="M${x + 24} ${y + h - 24} L${W / 2 - 130} ${H / 2 + 20} M${x + w - 24} ${y + h - 24} L${W / 2 + 130} ${H / 2 + 20}"/>
      <path d="M${x + 24} ${y + 24} L${W / 2 - 40} ${H / 2 + 60} Q${W / 2} ${H / 2 + 88} ${W / 2 + 40} ${H / 2 + 60} L${x + w - 24} ${y + 24}"/>
    </g></g></svg>`);
const pic = await sharp(`public${files.pic}`).resize({ width: 560, height: 470, fit: "inside" }).toBuffer();
const size = await sharp(pic).metadata();
await sharp(envelope)
  .composite([{ input: pic, left: Math.round((W - size.width) / 2), top: Math.round((H - size.height) / 2) }])
  .jpeg({ quality: 88 })
  .toFile(file(files.share));
console.log(`thumb: ${file(files.thumb)}\ndemo thumb: public/demo-thumbs/${slug}.webp\nshare card: ${file(files.share)}`);
