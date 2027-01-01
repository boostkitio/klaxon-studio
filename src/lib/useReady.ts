"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False in the page the server sends, true from the moment React has taken it
 * over. A component first drawn in the browser is ready straight away.
 */
export function useReady(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
