import assert from "node:assert/strict";
import { test } from "node:test";
// @ts-expect-error: node --test needs the .ts extension (tsc does not allow it here)
import { reasonKinds } from "./safeLog.ts";

test("held reasons are logged without the sender's address or domain", () => {
  assert.deepEqual(reasonKinds(["email:zebedee@example.com", "domain:example.com", "bot:random-letters"]), ["email", "domain", "bot:random-letters"]);
});
