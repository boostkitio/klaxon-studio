// The form is on screen before the page's code arrives. Pressed then, the
// browser sends the form by itself: without method="post" that puts everything
// typed in the web address, and with it the visitor still leaves the page. So
// every form posts, and its button (which Enter also presses) is off in the
// page the server sends.
import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import ts from "typescript";

// Node cannot read .tsx by itself: find it by the site's own "@/" and short names, and turn it into plain JavaScript.
// Nor does it find "next/link" without its ending.
const root = new URL("../", import.meta.url).href;
registerHooks({
  resolve(name, context, next) {
    const from = name.startsWith("@/") ? root + name.slice(2) : name.startsWith(".") && context.parentURL ? new URL(name, context.parentURL).href : null;
    const found = from && [".tsx", ".ts"].map((end) => from + end).find((url) => existsSync(fileURLToPath(url)));
    const ending = /^next\/[\w/-]+$/.test(name) && context.parentURL?.startsWith(root) ? ".js" : "";
    return next(found ?? name + ending, context);
  },
  load(url, context, next) {
    if (!url.startsWith(root) || !/\.tsx?$/.test(url)) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});

const { default: ContactPage } = await import("../app/(site)/contact/page.tsx");
/** The contact page as the server sends it, before any code has run. */
const served = renderToString(createElement(ContactPage));

test("nothing typed can reach the web address", () => {
  assert.match(served, /<form [^>]*method="post"/);
});

test("the button and the Enter key do nothing until the page is ready", () => {
  const buttons = served.match(/<button [^>]*type="submit"[^>]*>/g) ?? [];
  assert.equal(buttons.length, 1);
  assert.match(buttons[0], /disabled=""/);
  assert.doesNotMatch(buttons[0], /disabled:|data-busy="/, "the waiting button looks different");
});

test("every form in the code posts and uses SubmitButton, new ones included", () => {
  const forms = globSync("src/**/*.tsx")
    .map((file) => ({ file, code: readFileSync(file, "utf8") }))
    .filter(({ code }) => /<form\b/.test(code));
  const names = (list) => list.map(({ file }) => file);
  assert.ok(forms.length > 0);
  assert.deepEqual(names(forms.filter(({ code }) => /<form\b(?!\s+method="post")/.test(code))), []);
  assert.deepEqual(names(forms.filter(({ code }) => !/<SubmitButton\b/.test(code) || /<[Bb]utton\b[^>]*type="submit"/.test(code))), []);
});
