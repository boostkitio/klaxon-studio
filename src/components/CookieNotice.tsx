"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { followChoice, onChoice, readChoice, saveChoice, type Choice } from "@/lib/analytics";

const REOPEN = "klaxon:cookie-settings";
const words = {
  none: "Allow analytics cookies?",
  yes: "Analytics cookies are on.",
  no: "Analytics cookies are off.",
};

/**
 * Asks whether Google Analytics may run, and starts it only after a yes. It is
 * drawn in the browser, over the bottom of the page, so nothing moves. It comes
 * before the header so that the keyboard and screen readers meet it first, and
 * sits below it (z-50) so that the open menu covers it. globals.css leaves room
 * for it at the end of the page.
 */
export default function CookieNotice() {
  const choice = useSyncExternalStore(onChoice, readChoice, () => undefined);
  // The "Cookie settings" button that brought an answered notice back.
  const [reopened, setReopened] = useState<{ by: HTMLElement } | null>(null);
  const [aside, setAside] = useState(false);
  const notice = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const open = choice === null || reopened !== null;

  useEffect(() => {
    if (choice === undefined) return;
    if (choice !== "yes") return followChoice();
    // Google Analytics waits until the page has loaded and settled.
    let timer = 0;
    const settle = () => (timer = window.setTimeout(followChoice, 200));
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", settle);
    };
  }, [choice]);

  useEffect(() => {
    const reopen = (e: Event) => {
      setReopened({ by: (e as CustomEvent<HTMLElement>).detail });
      setAside(false);
    };
    window.addEventListener(REOPEN, reopen);
    return () => window.removeEventListener(REOPEN, reopen);
  }, []);

  useEffect(() => {
    if (reopened) notice.current?.focus({ preventScroll: true });
  }, [reopened]);

  // Out of the way while somebody types, or while a form's button is behind it.
  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const look = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = notice.current?.getBoundingClientRect();
        if (!box) return;
        const focused = document.activeElement;
        const typing = focused?.matches("input, textarea, select");
        const overSend = [...document.querySelectorAll("main button[type=submit]")].some((button) => {
          const b = button.getBoundingClientRect();
          return b.right > box.left && b.left < box.right && b.bottom > box.top && b.top < box.bottom;
        });
        setAside(!notice.current?.contains(focused) && (typing || overSend));
      });
    };
    look();
    const events = ["scroll", "resize", "focusin", "focusout"];
    events.forEach((name) => window.addEventListener(name, look, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((name) => window.removeEventListener(name, look));
    };
  }, [open, pathname]);

  if (!open) return null;

  const close = () => {
    reopened?.by.focus({ preventScroll: true });
    setReopened(null);
  };
  const answer = (value: Choice) => () => {
    saveChoice(value);
    close();
  };

  return (
    <section
      ref={notice}
      aria-label="Cookie choice"
      data-cookie-notice
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape" && reopened) close();
      }}
      className={`${aside ? "invisible" : ""} fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-center gap-x-5 gap-y-3 px-[20px] py-3 bg-white text-[var(--text-primary)] border-t border-[var(--border-strong)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:border sm:shadow-[var(--shadow-pop)] print:hidden`}
    >
      <p className="flex-1 min-w-[130px] text-[14px] leading-[1.4] sm:whitespace-nowrap">
        {words[choice ?? "none"]}{" "}
        <Link href="/privacy-policy" className="inline-block underline underline-offset-[3px] hover:text-[var(--text-brand)]">
          Privacy policy
        </Link>
      </p>
      <div className="grid grid-cols-2 gap-2">
        {(["no", "yes"] as const).map((value) => (
          <Button key={value} type="button" variant="ghost-dark" icon={false} className="min-h-11 px-[14px]!" onClick={answer(value)}>
            {value === "no" ? "Decline" : "Accept"}
          </Button>
        ))}
      </div>
    </section>
  );
}

/** In the footer of every page: brings the notice back so the answer can be changed. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={(e) => window.dispatchEvent(new CustomEvent(REOPEN, { detail: e.currentTarget }))}
    >
      Cookie settings
    </button>
  );
}
