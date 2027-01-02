/**
 * Google Analytics, which waits for a yes in the cookie notice
 * (components/CookieNotice.tsx). Until then, and after a no, its tag is not
 * loaded, nothing is queued for it and its cookies are removed.
 */
export const GA_ID = "G-T15XQVQSZG";
const KEY = "klaxon-analytics-choice";

export type Choice = "yes" | "no";

// Only for a browser that will not store the answer: kept until the page is reloaded.
let unstored: Choice | null = null;
const listeners = new Set<() => void>();

/** What this visitor answered, or null if they have not. */
export function readChoice(): Choice | null {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {}
  return stored === "yes" || stored === "no" ? stored : unstored;
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(KEY, choice);
    unstored = null;
  } catch {
    unstored = choice;
  }
  listeners.forEach((listener) => listener());
}

/** Calls back when the answer changes, here or in another tab. */
export function onChoice(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// gtag.js only reads Arguments objects, not arrays, hence `arguments`.
const gtag = function () {
  const w = window as Window & { dataLayer?: unknown[] };
  // eslint-disable-next-line prefer-rest-params
  (w.dataLayer = w.dataLayer || []).push(arguments);
} as (...args: unknown[]) => void;

/** Loads Google Analytics if the answer is yes, and takes it away if it is not. */
export function followChoice() {
  const allowed = readChoice() === "yes";
  Object.assign(window, { [`ga-disable-${GA_ID}`]: !allowed });
  const loaded = document.getElementById("google-analytics");
  if (!allowed) {
    removeCookies();
    if (loaded) refuseGoogle();
    return;
  }
  if (loaded) return;

  // The notice asks about analytics only, so nothing for advertising.
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  gtag("js", new Date());
  gtag("config", GA_ID);
  const script = document.createElement("script");
  script.id = "google-analytics";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(script);
}

/**
 * A yes taken back. The tag holds hits for up to five seconds and sends those
 * whatever `ga-disable` says, so from here the browser refuses the connection:
 * connect-src from next.config.ts without Google. It lasts until the page is
 * next loaded, so a second yes counts from then.
 */
function refuseGoogle() {
  if (document.getElementById("refuse-google")) return;
  const policy = document.createElement("meta");
  policy.id = "refuse-google";
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = "connect-src 'self' https://stream.mux.com";
  document.head.append(policy);
}

function removeCookies() {
  const host = location.hostname;
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!name.startsWith("_ga")) continue;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host.replace(/^www\./, "")}`]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  }
}

/** Sends an event to Google Analytics, or nothing at all without a yes. */
export function gaEvent(name: string, params: Record<string, string> = {}) {
  if (readChoice() !== "yes") return;
  // The tag may still be waiting for the page to settle: its set-up goes first.
  followChoice();
  gtag("event", name, params);
}
