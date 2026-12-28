import { defineQuery } from "next-sanity";

export const POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    author,
    metaDesc,
    lead,
    mainImage
  }
`);

export const POST_QUERY = defineQuery(`
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    "updatedAt": _updatedAt,
    "rev": _rev,
    author,
    metaDesc,
    lead,
    mainImage,
    body
  }
`);

export const POST_SLUGS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)]{ "slug": slug.current, "updatedAt": _updatedAt, "rev": _rev }
`);

export const CLIENT_LOGOS_QUERY = defineQuery(`
  *[_type == "clientLogo"] | order(order asc) {
    _id,
    name,
    logo,
    scale
  }
`);

/** Titles for a known set of post slugs: the related-reading blocks on service, case study and blog pages. */
export const POST_TITLES_BY_SLUGS_QUERY = defineQuery(`
  *[_type == "post" && slug.current in $slugs]{
    title,
    "slug": slug.current
  }
`);
