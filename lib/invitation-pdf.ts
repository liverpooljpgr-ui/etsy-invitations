import "server-only";
import { existsSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import puppeteer, { type Browser } from "puppeteer-core";

/** Phone-sized pages: the same screens a guest sees on a phone, in the same order (cover, photo & date, venue, timeline, details, RSVP, closing). */
const W = 390;
const H = 844;
const SCALE = 2;
const JPEG_QUALITY = 80; // about 430 KB for the 7 pages: the same look on a phone as the first, heavier version (780 KB)

/** Chrome takes a lossless picture; one careful compression here keeps the PDF small. */
async function pack(png: Uint8Array): Promise<Buffer> {
  return sharp(png).jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
}

const LOCAL_CHROME = [
  process.env.PDF_CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter((p): p is string => !!p);

async function launch(): Promise<Browser> {
  if (process.env.VERCEL) {
    const { default: chromium } = await import("@sparticuz/chromium");
    return puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: "shell" });
  }
  const executablePath = LOCAL_CHROME.find((p) => existsSync(p));
  if (!executablePath) throw new Error("No Chrome found for the PDF export. Set PDF_CHROME_PATH.");
  return puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
}

/**
 * A cozy design (the present or the door, the street, the window...): one page per screen, taken from the invitation's /screen?s=<screen> page,
 * which holds each screen still. The pictures move (snow, lights, people), so each is taken after the screen has settled.
 */
async function cozyPdf(page: import("puppeteer-core").Page, publicUrl: string, title: string, screens: string[]): Promise<Uint8Array> {
  const shots: Buffer[] = [];
  for (const s of screens) {
    const res = await page.goto(`${publicUrl}/screen?s=${s}`, { waitUntil: "networkidle0", timeout: 45000 });
    if (!res || !res.ok()) throw new Error("The invitation page could not be opened.");
    await page.addStyleTag({ content: "nextjs-portal,.gx-music,.music-btn,.swipe-hint,.bd-hear,.dw-x{display:none!important}" });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 3200));
    shots.push(await pack(await page.screenshot({ type: "png" })));
  }
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setAuthor("PIXELINVITE");
  pdf.setSubject("Keepsake copy of the invitation");
  pdf.setCreator("PIXELINVITE");
  for (const jpg of shots) {
    const img = await pdf.embedJpg(jpg);
    pdf.addPage([W, H]).drawImage(img, { x: 0, y: 0, width: W, height: H });
  }
  return await pdf.save();
}

/**
 * A postcard for printing: ONE page of 5 x 7 inches (the US A7 card) at 300 dots per inch, from the invitation's /screen?s=print page:
 * the party side with every detail, without the buttons and the reply-by line.
 */
export async function renderPrintCard(publicUrl: string, title: string): Promise<Uint8Array> {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 500, height: 700, deviceScaleFactor: 3 }); // 1500 x 2100 pixels
    const res = await page.goto(`${publicUrl}/screen?s=print`, { waitUntil: "networkidle0", timeout: 45000 });
    if (!res || !res.ok()) throw new Error("The invitation page could not be opened.");
    await page.addStyleTag({ content: "nextjs-portal,.music-btn{display:none!important}" });
    await page.evaluate(() => document.fonts.ready);
    // the pet memorial is a tall page: its column is sized so that all of it is on the card
    await page.evaluate(() => {
      const col = document.querySelector<HTMLElement>(".mc-print .mc-col");
      if (col) col.style.zoom = String(Math.min(1.2, (window.innerHeight - 76) / col.offsetHeight));
    });
    await new Promise((r) => setTimeout(r, 1200));
    const jpg = await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 94, chromaSubsampling: "4:4:4" }).withMetadata({ density: 300 }).toBuffer();
    const doc = await PDFDocument.create();
    doc.setTitle(title);
    doc.setAuthor("PIXELINVITE");
    doc.setSubject("Printable card, 5 x 7 inches");
    doc.setCreator("PIXELINVITE");
    doc.addPage([360, 504]).drawImage(await doc.embedJpg(jpg), { x: 0, y: 0, width: 360, height: 504 }); // 72 points to an inch
    return await doc.save();
  } finally {
    await browser.close();
  }
}

/**
 * Opens the PUBLISHED invitation (the public page, exactly what guests see) in a headless phone-sized browser and takes one picture per
 * screen. Reduced motion is switched on, so the envelope opens at once and every screen is already in its final state.
 * A website-type design (`website`) gives ONE page: the page with its main objects (the cards, the photos, the mirror with the secret photo
 * shown and the flowers) and the banner at the bottom (names and date, no countdown), without the envelope cover and the details pages.
 */
export async function renderInvitationPdf(publicUrl: string, title: string, website = false, cozyScreens?: string[]): Promise<Uint8Array> {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE, isMobile: true, hasTouch: true });
    if (cozyScreens) return await cozyPdf(page, publicUrl, title, cozyScreens);
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    const res = await page.goto(publicUrl, { waitUntil: "networkidle0", timeout: 45000 });
    if (!res || !res.ok()) throw new Error("The invitation page could not be opened.");
    await page.addStyleTag({ content: "nextjs-portal,.music-btn,.swipe-hint{display:none!important}" });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 700));

    if (website) {
      await page.click(".pw-envbtn"); // reduced motion: the envelope opens at once and the page appears
      await page.waitForSelector(".pw-home:not([hidden]) .pw-stage", { timeout: 15000 });
      await new Promise((r) => setTimeout(r, 1200));
      // on paper nothing can be wiped: the secret photo is shown, and the banner keeps its words but not the running countdown or the link back
      await page.addStyleTag({ content: ".pw-mist,.pw-count,.pw-banner .pw-link{display:none!important}" });
      // the page is as tall as its collage and banner: the viewport grows to hold it, then the part from the top to the end of the banner is photographed
      const bottom = await page.evaluate(() => Math.ceil(((document.querySelector(".pw-banner") ?? document.querySelector(".pw-stage")) as HTMLElement).getBoundingClientRect().bottom));
      await page.setViewport({ width: W, height: Math.max(H, bottom), deviceScaleFactor: SCALE, isMobile: true, hasTouch: true });
      await new Promise((r) => setTimeout(r, 800));
      const jpg = await pack(await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: W, height: bottom } }));
      const doc = await PDFDocument.create();
      doc.setTitle(title);
      doc.setAuthor("PIXELINVITE");
      doc.setSubject("Keepsake copy of the website");
      doc.setCreator("PIXELINVITE");
      const img = await doc.embedJpg(jpg);
      doc.addPage([W, bottom]).drawImage(img, { x: 0, y: 0, width: W, height: bottom });
      return await doc.save();
    }

    const shots: Buffer[] = [];
    // 1. the cover with the closed envelope
    shots.push(await pack(await page.screenshot({ type: "png" })));
    // 2. tap the envelope (reduced motion: it opens without the animation), then each screen in turn
    await page.click(".env-btn");
    await page.waitForSelector('[data-card="2"]', { timeout: 15000 });
    await new Promise((r) => setTimeout(r, 900));
    const count = await page.$$eval(".card[data-card]", (els) => Math.max(...els.map((e) => Number(e.getAttribute("data-card")) || 0)));
    for (let n = 2; n <= count; n++) {
      const found = await page.evaluate((k) => {
        const el = document.querySelector<HTMLElement>(`.card[data-card="${k}"]`);
        if (!el) return false;
        el.scrollIntoView({ block: "start" });
        el.classList.add("in");
        return true;
      }, n);
      if (!found) continue;
      await new Promise((r) => setTimeout(r, 700));
      shots.push(await pack(await page.screenshot({ type: "png" })));
    }

    const pdf = await PDFDocument.create();
    pdf.setTitle(title);
    pdf.setAuthor("PIXELINVITE");
    pdf.setSubject("Keepsake copy of the invitation");
    pdf.setCreator("PIXELINVITE");
    for (const jpg of shots) {
      const img = await pdf.embedJpg(jpg);
      const p = pdf.addPage([W, H]);
      p.drawImage(img, { x: 0, y: 0, width: W, height: H });
    }
    return await pdf.save();
  } finally {
    await browser.close();
  }
}
