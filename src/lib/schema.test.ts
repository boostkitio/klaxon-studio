import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// schema.ts imports its neighbours without an extension, which node --test cannot resolve.
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.\/[\w-]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { blogPostingSchema } = await import("./schema");
const { AUTHOR_FIX_REV, postEditTime } = await import("./post-edit-times");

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

test("a post with no author is credited to the business, not to a person", () => {
  assert.deepEqual(blogPostingSchema(post).author, { "@id": "https://klaxon.studio/#business" });
});

test("the December 2026 author fix does not count as an edit, and a later edit does", () => {
  const slug = "what-is-branded-content";
  const fixed = { slug, rev: AUTHOR_FIX_REV, updatedAt: "2026-12-28T12:00:00Z" };
  assert.equal(postEditTime(fixed), "2026-07-14T11:52:29Z");
  assert.equal(postEditTime({ ...fixed, rev: "later", updatedAt: "2027-01-05T09:00:00Z" }), "2027-01-05T09:00:00Z");
});
