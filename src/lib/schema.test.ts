import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// schema.ts imports its neighbours without an extension, which node --test cannot resolve.
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.\/[\w-]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { blogPostingSchema } = await import("./schema");

const post = { title: "Title", description: "Description", slug: "a-post" };

test("a blog post never states a publishing date, even if one is passed in", () => {
  const withDate = { ...post, updatedAt: "2026-08-24T14:04:31Z", publishedAt: "2025-11-15" };
  const schema = blogPostingSchema(withDate);
  assert.equal("datePublished" in schema, false);
  assert.equal(schema.dateModified, "2026-08-24T14:04:31Z");
  assert.doesNotMatch(JSON.stringify(schema), /2025-11-15/);
});

test("dateModified is left out when there is no real edit time", () => {
  const withDate = { ...post, publishedAt: "2025-11-15" };
  assert.equal("dateModified" in blogPostingSchema(withDate), false);
});
