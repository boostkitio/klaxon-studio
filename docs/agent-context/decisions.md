# Project decisions

Record durable, repository-safe technical decisions here. Include date,
decision, evidence, consequences, and superseded decision where applicable.
Do not store credentials or private client/commercial notes.

## 2026-10-17: SEO structure and internal linking

- Related links (case study to case study, case study to blog, blog to blog)
  are allocated by `allocateRelated()` in `src/lib/related.ts`, which only
  picks relevant candidates but guarantees every page at least two in-content
  links. Evidence: before, one case study had a single in-content link and two
  blog posts had two. Add new case studies or posts to the curated maps there
  and the allocation rebalances itself.
- The business JSON-LD (`businessSchema()`) is on every page and Next repeats
  JSON-LD in the hydration payload (about four copies per page), so keep it
  short. Offers belong on service pages, founders on `/about`
  (`businessFoundersSchema()`, same `@id`).
- Unlayered CSS in `src/styles/tokens/base.css` beats Tailwind utilities, so it
  must not set `text-decoration` on links either (it was hiding every
  `underline` class).
- The sitemap includes a video entry per case study. Next writes sitemap values
  verbatim, so `src/app/sitemap.ts` XML-escapes them.

## 2026-12-28: no publishing date on blog posts

- Blog posts give Google no `datePublished`. Twelve of the dates in Sanity were
  typed into the July 2026 import script with no source, and the Historic
  England post was not live on the date it carries. `dateModified` stays,
  because it is Sanity's real edit time; it is left out if there is none.
- `publishedAt` stays in Sanity only as the hidden order of `/blog`. Do not show
  it or give it to search engines.
- `datePublished` can come back in `blogPostingSchema()` once Klaxon gives the
  real publishing dates and they are in Sanity.

## 2026-12-28: "The Klaxon team" as author of the 12 imported posts

- The July 2026 import script gave 12 posts a named author with no source. Matt
  approved putting "The Klaxon team" back. The author field is now empty in
  Sanity for those 12, which makes the page show "The Klaxon team" and the
  structured data point to the business record. Name a person only when Klaxon
  says who wrote the post.
- That change moved the 12 edit times in Sanity to 28 December 2026.
  `src/lib/post-edit-times.ts` keeps the earlier times for the sitemap and
  `dateModified` until a post is next edited.
