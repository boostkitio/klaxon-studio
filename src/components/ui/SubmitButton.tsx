"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/Button";
import { useReady } from "@/lib/useReady";

// Firefox remembers that a button was on and restores it when the page is
// reloaded, unless told not to. React's types leave this attribute off buttons.
const offAgainOnReload = { autoComplete: "off" };

/**
 * The submit button of every form. It is off until React has taken over the
 * page, and looks the same either way: style the sending state with
 * `data-busy:`, never `disabled:`. Pressed sooner (Enter in a field presses it
 * too) the browser would send the form itself and leave the page. Put
 * method="post" on the form as well: a password manager can send it without the
 * button, and a form without a method puts what was typed in the web address.
 */
export function SubmitButton({
  busy = false,
  ...props
}: Omit<ComponentProps<typeof Button>, "type" | "disabled"> & { busy?: boolean }) {
  const ready = useReady();
  return (
    <Button
      type="submit"
      {...offAgainOnReload}
      {...props}
      data-busy={busy || undefined}
      disabled={busy || !ready}
    />
  );
}
