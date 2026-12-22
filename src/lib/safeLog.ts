/**
 * Why the filter held something, without the detail: a reason such as
 * `email:<address>` or `domain:<their domain>` names the sender. The `bot:` checks are
 * fixed labels, so those are kept whole.
 */
export function reasonKinds(reasons: string[]): string[] {
  return reasons.map((reason) => (/^bot:[a-z-]+(:\d+)?$/.test(reason) ? reason : reason.split(":")[0]));
}
