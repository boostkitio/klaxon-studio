// The footer's year was typed by hand, so it stayed on 2026 after New Year.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

test("the footer says the year it is", () => {
  assert.match(readFileSync("src/components/Footer.tsx", "utf8"), /© <CurrentYear built=\{new Date\(\)\.getFullYear\(\)\} \/> Klaxon Studio Ltd/);
});

test("a page built in an earlier year is sent as it was built, for the browser to put right", async (t) => {
  const { CurrentYear } = await import("./CurrentYear.ts");
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2031-06-15T12:00:00Z") });
  assert.equal(renderToString(createElement(CurrentYear, { built: 2027 })), "2027");
});
