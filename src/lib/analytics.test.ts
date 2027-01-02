// Google Analytics loaded for everybody, while the privacy page said this site
// set no tracking cookies. It now waits for a yes in the cookie notice.
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";

/** Just enough of a browser: what was queued for Google, which scripts were added, and the cookies. */
let scripts: { id: string; src?: string; content?: string }[];
let cookies: Map<string, string>;
let queued: () => unknown[][];
let storage: { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void };

function browser(saved: Record<string, string> = {}) {
  scripts = [];
  cookies = new Map();
  const kept = new Map(Object.entries(saved));
  storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => void kept.set(key, value) };
  const window = Object.assign(new EventTarget(), {} as Record<string, unknown>);
  queued = () => ((window.dataLayer as ArrayLike<unknown>[]) ?? []).map((entry) => Array.from(entry));
  const document = {
    getElementById: (id: string) => scripts.find((script) => script.id === id) ?? null,
    createElement: () => ({}),
    head: { append: (element: { id: string }) => scripts.push(element) },
    get cookie() {
      return [...cookies].map(([name, value]) => `${name}=${value}`).join("; ");
    },
    set cookie(line: string) {
      const [name, value] = line.split(";")[0].split("=");
      if (/max-age=0/.test(line)) cookies.delete(name);
      else cookies.set(name, value);
    },
  };
  Object.assign(globalThis, { window, document, location: { hostname: "klaxon.studio" } });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, get: () => storage });
}

// A new copy each time, as on a page that has just been loaded.
let copy = 0;
const load = () => import(`./analytics.ts?copy=${copy++}`) as Promise<typeof import("./analytics")>;

beforeEach(() => browser());

test("before an answer nothing is loaded or queued, and older Google cookies go", async () => {
  const { followChoice, gaEvent, readChoice } = await load();
  Object.assign(document, { cookie: "_ga=1" });
  Object.assign(document, { cookie: "theme=dark" });
  followChoice();
  gaEvent("contact_click", { method: "phone" });
  assert.equal(readChoice(), null);
  assert.deepEqual([scripts, queued(), document.cookie], [[], [], "theme=dark"]);
});

test("after a no nothing is loaded or queued, on this page or the next", async () => {
  const first = await load();
  first.saveChoice("no");
  first.followChoice();
  const next = await load();
  next.followChoice();
  next.gaEvent("generate_lead");
  assert.equal(next.readChoice(), "no");
  assert.deepEqual([scripts, queued()], [[], []]);
});

test("after a yes the tag is loaded once, set up once, before any event and with no advertising", async () => {
  const { followChoice, gaEvent, saveChoice } = await load();
  saveChoice("yes");
  gaEvent("contact_click", { method: "phone" });
  followChoice();
  followChoice();
  assert.deepEqual(scripts.map((script) => script.src), ["https://www.googletagmanager.com/gtag/js?id=G-T15XQVQSZG"]);
  assert.deepEqual(queued().map(([command, name]) => (command === "js" ? "js" : `${command} ${name}`)), [
    "consent default",
    "js",
    "config G-T15XQVQSZG",
    "event contact_click",
  ]);
  assert.deepEqual(queued()[0][2], {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
});

test("a yes taken back switches Google Analytics off, clears its cookies and lets nothing more out", async () => {
  browser({ "klaxon-analytics-choice": "yes" });
  const { followChoice, gaEvent, saveChoice } = await load();
  followChoice();
  const before = queued().length;
  Object.assign(document, { cookie: "_ga_T15XQVQSZG=1" });
  saveChoice("no");
  followChoice();
  followChoice();
  gaEvent("contact_click");
  // Hits the tag was already holding are refused by the browser, once.
  assert.deepEqual(scripts.slice(1).map(({ content }) => content), ["connect-src 'self' https://stream.mux.com"]);
  assert.equal((window as unknown as Record<string, unknown>)["ga-disable-G-T15XQVQSZG"], true);
  assert.deepEqual([queued().length, document.cookie], [before, ""]);
});

test("a browser that will not store the answer still follows it on this page", async () => {
  const refuse = () => {
    throw new Error("blocked");
  };
  storage = { getItem: refuse, setItem: refuse };
  const { followChoice, readChoice, saveChoice } = await load();
  assert.equal(readChoice(), null);
  saveChoice("yes");
  followChoice();
  assert.equal(readChoice(), "yes");
  assert.equal(scripts.length, 1);
});

test("the page hears about an answer given here or in another tab", async () => {
  const { onChoice, saveChoice } = await load();
  let heard = 0;
  const stop = onChoice(() => heard++);
  saveChoice("no");
  window.dispatchEvent(new Event("storage"));
  stop();
  saveChoice("yes");
  window.dispatchEvent(new Event("storage"));
  assert.equal(heard, 2);
});

test("nothing else on the site loads Google's tag", () => {
  const files = globSync("src/**/*.{ts,tsx}").filter((file) => !file.endsWith(".test.ts"));
  const loaders = files.filter((file) => /googletagmanager\.com|@next\/third-parties/.test(readFileSync(file, "utf8")));
  assert.deepEqual(loaders.map((file) => file.replaceAll("\\", "/")), ["src/lib/analytics.ts"]);
});
