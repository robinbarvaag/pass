/**
 * Inspirasjonsskjermbilder (konseptoppgave C-01, PLAN §8).
 *
 * Leser `inspo/sources.json`, tar skjermbilder med systemets Chrome via
 * puppeteer-core og lagrer:
 *   - rå PNG i `inspo/_raw/` (gitignored)
 *   - komprimert webp i `inspo/<category>/<slug>-<viewport>.webp`
 *
 *   bun run inspo                       # alle kilder
 *   bun run inspo -- --only=autopass,ferde
 *   bun run inspo -- --dark             # prefers-color-scheme: dark → «-dark»-suffiks
 *   bun run inspo -- --forced-colors    # forced-colors: active → «-forced»-suffiks
 *
 * Valg via env: CHROME_PATH (sti til Chrome/Edge), INSPO_CONCURRENCY (standard 3).
 *
 * Puppeteer, ikke Playwright: Playwright henger under Bun på Windows (poynt-notat).
 * Skriptet er ren TS uten Bun-API-er og kan også kjøres med `node inspo.ts`.
 * Tredjepartsinnhold er bare til intern bruk.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer, { type Browser, type Frame, type Page } from "puppeteer-core";
import sharp from "sharp";

type Source = {
  slug: string;
  url: string;
  category: string;
  viewports: number[];
  dark?: boolean;
  clip?: { x: number; y: number; width: number; height: number };
  notes?: string;
};

const MAX_HEIGHT = 4000;
const NAV_TIMEOUT = 45_000;
const VIEWPORT_HEIGHTS: Record<number, number> = { 390: 844, 820: 1180, 1440: 900 };

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const inspoDir = join(root, "inspo");
const rawDir = join(inspoDir, "_raw");

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const only = args
  .find((a) => a.startsWith("--only="))
  ?.slice("--only=".length)
  .split(",")
  .filter(Boolean);
const dark = flag("dark");
const forcedColors = flag("forced-colors");
const suffix = `${dark ? "-dark" : ""}${forcedColors ? "-forced" : ""}`;
const concurrency = Number(process.env.INSPO_CONCURRENCY ?? 3);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Avviser etter `ms` (page.evaluate og screenshot har ingen egen timeout). */
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label}: timeout etter ${ms} ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    process.env.LOCALAPPDATA &&
      join(process.env.LOCALAPPDATA, "Google\\Chrome\\Application\\chrome.exe"),
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  const found = candidates.find((p): p is string => Boolean(p && existsSync(p)));
  if (!found) throw new Error("Fant ikke Chrome. Sett CHROME_PATH.");
  return found;
}

/** Tekst på knapper som godtar/lukker cookiebannere (nb, sv, da, en). */
const CONSENT_RE =
  /^\s*(godta|godkjenn|aksepter|accept|tillat|tillåt|godkänn|acceptera|accepter|ok|ja|jeg forstår|i accept|i agree|agree|allow|forstått|lukk|hide cookie|skjul)\b/i;

async function dismissInFrame(frame: Frame): Promise<number> {
  try {
    const run = frame.evaluate((source: string) => {
      const re = new RegExp(source, "i");
      const selector =
        'button, [role="button"], a[class*="cookie" i], a[id*="cookie" i], input[type="button"], input[type="submit"]';
      // Går også inn i shadow DOM (f.eks. helsenorge sine web components).
      const els: HTMLElement[] = [];
      const walk = (scope: Document | ShadowRoot) => {
        els.push(...Array.from(scope.querySelectorAll<HTMLElement>(selector)));
        for (const host of Array.from(scope.querySelectorAll("*"))) {
          if (host.shadowRoot) walk(host.shadowRoot);
        }
      };
      walk(document);
      let clicked = 0;
      for (const el of els) {
        const text = (
          el.textContent ||
          (el as HTMLInputElement).value ||
          el.getAttribute("aria-label") ||
          ""
        )
          .replace(/\s+/g, " ")
          .trim();
        if (!text || text.length > 40 || !re.test(text)) continue;
        // Klikk bare når en nær forelder handler om cookies/samtykke (unngår f.eks. tematoggler).
        const context =
          /cookie|informasjonskaps|kakor|samtykke|consent|privacy|personvern|gdpr|analys|statistikk/i;
        let node: Node | null = el.parentNode;
        let inBanner = false;
        for (let depth = 0; node && depth < 8; depth++) {
          const host = node instanceof ShadowRoot ? node.host : node;
          if (host instanceof Element) {
            const t = host.textContent ?? "";
            const attrs = `${host.id} ${host.getAttribute("class") ?? ""} ${host.getAttribute("aria-label") ?? ""}`;
            if (context.test(attrs) || (t.length < 3000 && context.test(t))) {
              inBanner = true;
              break;
            }
          }
          node = node instanceof ShadowRoot ? node.host : node.parentNode;
        }
        if (!inBanner) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        el.click();
        clicked++;
        if (clicked >= 2) break;
      }
      return clicked;
    }, CONSENT_RE.source);
    return await withTimeout(run, 5000, "cookies");
  } catch {
    return 0;
  }
}

async function dismissCookies(page: Page): Promise<number> {
  let total = 0;
  for (const frame of page.frames()) total += await dismissInFrame(frame);
  return total;
}

/** Scroller nedover for å trigge lazy-loading, og tilbake til toppen. */
async function primeLazyContent(page: Page): Promise<void> {
  const run = page.evaluate(async (max: number) => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.8));
    const end = Math.min(document.documentElement.scrollHeight, max);
    for (let y = 0; y < end; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 250));
    }
    window.scrollTo(0, 0);
  }, MAX_HEIGHT);
  await withTimeout(run, 20_000, "scroll").catch(() => {});
}

async function capture(browser: Browser, source: Source, width: number): Promise<string> {
  const height = VIEWPORT_HEIGHTS[width] ?? 900;
  const mobile = width < 600;
  const name = `${source.slug}-${width}${suffix}`;
  const page = await browser.newPage();
  try {
    const ua = (await browser.userAgent()).replace("HeadlessChrome", "Chrome");
    await page.setUserAgent(
      mobile ? ua.replace(/\(Windows[^)]*\)/, "(Linux; Android 14; Pixel 8) Mobile") : ua,
    );
    await page.setExtraHTTPHeaders({ "Accept-Language": "nb-NO,nb;q=0.9,no;q=0.8,en;q=0.7" });
    await page.setViewport({
      width,
      height,
      deviceScaleFactor: mobile ? 2 : 1,
      isMobile: mobile,
      hasTouch: mobile,
    });
    // Lys modus eksplisitt, ellers arves OS-innstillingen (mørk på denne maskinen).
    const features = [
      { name: "prefers-color-scheme", value: dark || source.dark ? "dark" : "light" },
    ];
    if (forcedColors) features.push({ name: "forced-colors", value: "active" });
    await page.emulateMediaFeatures(features);

    let status = "?";
    try {
      const res = await page.goto(source.url, { waitUntil: "networkidle2", timeout: NAV_TIMEOUT });
      status = String(res?.status() ?? "?");
    } catch (err) {
      status = `timeout (${String(err).slice(0, 80)})`;
    }
    await sleep(1000);
    const clicked = await dismissCookies(page);
    if (clicked) await sleep(1500);
    await primeLazyContent(page);
    await page.waitForNetworkIdle({ idleTime: 500, timeout: 10_000 }).catch(() => {});
    await sleep(1000);
    // Ny runde: noen bannere dukker opp først etter scrolling.
    if (await dismissCookies(page)) await sleep(600);

    const docHeight = await withTimeout(
      page.evaluate(() =>
        Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0),
      ),
      5000,
      "height",
    ).catch(() => height);
    const clip = source.clip ?? {
      x: 0,
      y: 0,
      width,
      height: Math.min(Math.max(docHeight, height), MAX_HEIGHT),
    };
    const rawPath = join(rawDir, `${name}.png`);
    const png = await withTimeout(
      page.screenshot({ path: rawPath as `${string}.png`, clip, captureBeyondViewport: true }),
      60_000,
      "screenshot",
    );

    const outDir = join(inspoDir, source.category);
    await mkdir(outDir, { recursive: true });
    const webpPath = join(outDir, `${name}.webp`);
    await sharp(png)
      .resize({ width: 1440, withoutEnlargement: true })
      .webp({ quality: 70 })
      .toFile(webpPath);
    return `✓ ${name} [${status}] h=${clip.height}${clicked ? ` cookies=${clicked}` : ""}`;
  } finally {
    await page.close().catch(() => {});
  }
}

const sources = JSON.parse(await readFile(join(inspoDir, "sources.json"), "utf8")) as Source[];
const selected = only ? sources.filter((s) => only.includes(s.slug)) : sources;
if (!selected.length) throw new Error("Ingen kilder valgt.");
await mkdir(rawDir, { recursive: true });

const jobs = selected.flatMap((s) => s.viewports.map((w) => ({ source: s, width: w })));
const executablePath = findChrome();
console.log(`Chrome: ${executablePath}\n${jobs.length} skjermbilder, ${concurrency} parallelt`);

// Én nettleser per arbeider: faner i bakgrunnen kan henge på screenshot.
const launch = () =>
  puppeteer.launch({
    executablePath,
    headless: true,
    protocolTimeout: 90_000,
    args: ["--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--lang=nb-NO"],
  });

const failures: string[] = [];
let next = 0;
async function worker() {
  let browser = await launch();
  while (next < jobs.length) {
    const job = jobs[next++];
    if (!job) break;
    try {
      console.log(await withTimeout(capture(browser, job.source, job.width), 150_000, "capture"));
    } catch (err) {
      const msg = `✗ ${job.source.slug}-${job.width}: ${String(err).slice(0, 200)}`;
      failures.push(msg);
      console.log(msg);
      // Start nettleseren på nytt i tilfelle den er i en dårlig tilstand.
      await withTimeout(browser.close(), 10_000, "close").catch(() => browser.process()?.kill());
      browser = await launch();
    }
  }
  await withTimeout(browser.close(), 10_000, "close").catch(() => browser.process()?.kill());
}
await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));

if (failures.length) {
  console.log(`\n${failures.length} feilet:\n${failures.join("\n")}`);
}
console.log(`\nFerdig: ${jobs.length - failures.length}/${jobs.length}`);
process.exit(failures.length ? 1 : 0);
