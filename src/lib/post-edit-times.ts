/**
 * On 28 December 2026 one bulk change in Sanity cleared the author of the 12
 * imported posts. It moved their edit times to that day although the articles
 * did not change. While that change is still a post's latest one, use the edit
 * time Sanity held before it. The next real edit gives the post a new revision,
 * and Sanity's own time is used again.
 */
export const AUTHOR_FIX_REV = "author-fix-2026-12-28";

const EDITED_BEFORE_AUTHOR_FIX: Record<string, string | undefined> = {
  "animation-vs-live-action-explainer-video": "2026-08-24T14:04:31Z",
  "how-long-should-a-brand-film-be": "2026-07-14T11:52:27Z",
  "how-much-does-video-production-cost": "2026-07-14T11:52:24Z",
  "how-to-brief-a-video-production-company": "2026-08-21T14:19:33Z",
  "how-to-build-a-video-content-strategy": "2026-08-24T14:06:56Z",
  "the-case-for-the-brand-documentary": "2026-07-14T11:52:41Z",
  "video-for-the-health-sector": "2026-08-24T14:08:06Z",
  "what-happens-on-a-shoot-day": "2026-12-08T10:03:02Z",
  "what-is-branded-content": "2026-07-14T11:52:29Z",
  "what-makes-a-great-podcast": "2026-08-24T14:10:10Z",
  "why-most-b2b-video-is-forgettable": "2026-08-24T14:11:29Z",
  "why-your-corporate-video-isnt-working": "2026-08-24T14:11:50Z",
};

export function postEditTime(post: { slug: string; rev?: string; updatedAt?: string }): string | undefined {
  return post.rev === AUTHOR_FIX_REV ? EDITED_BEFORE_AUTHOR_FIX[post.slug] : post.updatedAt;
}
