"use client";

import { useSyncExternalStore } from "react";

const neverChanges = () => () => {};

/**
 * This year, by the visitor's clock. Pages are built once and kept, so the page
 * the server sends carries the year it was built in (`built`), and the browser
 * then shows the real one. Reading the date straight away in the browser instead
 * would clash with an older page: a script error, and the whole page drawn again.
 */
export function CurrentYear({ built }: { built: number }) {
  return useSyncExternalStore(neverChanges, () => new Date().getFullYear(), () => built);
}
