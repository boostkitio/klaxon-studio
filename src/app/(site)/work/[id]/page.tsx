import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import JsonLd from "@/components/JsonLd";
import VideoEmbed from "@/components/VideoEmbed";
import FaqAccordion from "@/components/FaqAccordion";
import RelatedLinks from "@/components/RelatedLinks";
import { workAll } from "@/lib/content";
import { servicesForProject, relatedProjectsForProject, relatedPostSlugsForProject } from "@/lib/related";
import { muxThumbnail, muxThumbnailSrcSet } from "@/lib/mux";
import { vimeoThumbnailSrcSet } from "@/lib/vimeo";
import { videoObjectSchema, breadcrumbSchema, faqPageSchema } from "@/lib/schema";
import { ogFor } from "@/lib/site";
import { sanityFetch } from "@/sanity/lib/fetch";
import { POST_TITLES_BY_SLUGS_QUERY } from "@/sanity/lib/queries";

export function generateStaticParams() {
  return workAll.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const proj = workAll.find((p) => p.id === id);
  if (!proj) return {};
  // proj.lead alone is a 35-65 character strapline: too short to fill a
  // search snippet, and it names neither the client nor who made the film.
  const title = `${proj.client}: ${proj.title}`;
  const description = `${proj.lead} ${proj.client} case study by Klaxon Studio, a video production company in London.`;
  const meta = ogFor(title, description, `/work/${proj.id}`);
  // The root template appends " | Klaxon Studio"; drop it where that would
  // push the title past the ~60 characters Google shows.
  return `${title} | Klaxon Studio`.length > 60 ? { ...meta, title: { absolute: title } } : meta;
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proj = workAll.find((p) => p.id === id);
  if (!proj) notFound();

  // Same pattern as the service pages: resolve titles from Sanity, keep the
  // curated order, and drop any slug that is no longer published.
  const postSlugs = relatedPostSlugsForProject(proj.id);
  const fetchedPosts = postSlugs.length
    ? await sanityFetch<{ slug: string; title: string }[]>({
        query: POST_TITLES_BY_SLUGS_QUERY,
        params: { slugs: postSlugs },
        tags: ["post"],
      })
    : [];
  const relatedPosts = postSlugs
    .map((slug) => fetchedPosts.find((p) => p.slug === slug))
    .filter((p): p is { slug: string; title: string } => Boolean(p));

  const vimeoSrc = `https://player.vimeo.com/video/${proj.vimeo}?${proj.vimeoHash ? `h=${proj.vimeoHash}&` : ""}title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479`;

  return (
    <main>
      <JsonLd
        data={[
          videoObjectSchema(proj),
          ...(proj.faqs ? [faqPageSchema(proj.faqs)] : []),
          breadcrumbSchema([
            { name: "Work", path: "/work" },
            { name: `${proj.client}: ${proj.title}`, path: `/work/${proj.id}` },
          ]),
        ]}
      />
      <section className="pt-[clamp(48px,6vw,84px)] pb-[clamp(28px,3.4vw,40px)]">
        <div className="max-w-[1280px] mx-auto px-[clamp(20px,5vw,48px)]">
          <Link
            href="/work"
            className="inline-flex items-center gap-[9px] font-mono font-medium text-[10px] tracking-[0.12em] uppercase text-[var(--text-muted)] hover:text-[var(--brand)] transition-colors mb-[clamp(28px,4vw,44px)]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square">
              <path d="M20 12H5" />
              <path d="M11 18l-6-6 6-6" />
            </svg>
            All work
          </Link>
          <span className="flex items-center gap-[11px] font-mono font-medium text-[11px] tracking-[0.12em] uppercase text-[var(--text-muted)] mb-[clamp(16px,2.2vw,24px)]">
            <span className="w-[4px] h-[1em] bg-[var(--brand)]" />
            {proj.title}, {proj.sector}
          </span>
          <h1 className="font-display font-[var(--kx-dw,700)] text-[clamp(31px,4.5vw,61px)] leading-[0.98] tracking-[-0.04em] max-w-[18ch]">
            {proj.client}
            <span className="text-[var(--brand)]">.</span>
          </h1>
        </div>
      </section>

      <section className="pb-[clamp(40px,5vw,64px)]">
        <div className="max-w-[1280px] mx-auto px-[clamp(20px,5vw,48px)]">
          <div className="relative w-full aspect-video overflow-hidden bg-black">
            {proj.vimeo ? (
              <VideoEmbed
                src={vimeoSrc}
                poster={proj.vimeoThumb ?? muxThumbnail(proj.video, 1280)}
                // Responsive variants: phones were downloading the 1280px
                // poster, which is the LCP image on every case study.
                posterSrcSet={proj.vimeoThumb ? vimeoThumbnailSrcSet(proj.vimeoThumb) : muxThumbnailSrcSet(proj.video)}
                sizes="(min-width: 1280px) 1184px, 100vw"
                title={`${proj.client}: ${proj.title}`}
              />
            ) : (
              <video src={proj.video} controls playsInline className="absolute inset-0 w-full h-full object-contain bg-black" />
            )}
          </div>
        </div>
      </section>

      <section className="pb-[clamp(28px,3.5vw,48px)]">
        <div
          className="max-w-[1280px] mx-auto px-[clamp(20px,5vw,48px)] grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-[clamp(40px,5vw,72px)] items-start"
        >
          <div className="min-w-0">
            <p className="font-display font-[var(--kx-dw,700)] text-[clamp(20px,2.4vw,30px)] leading-[1.16] tracking-[-0.025em]">
              {proj.lead}
            </p>
            <div className="flex flex-wrap gap-2 my-[clamp(28px,3.4vw,40px)]">
              {[...new Set([...proj.cat, proj.sector])].map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center px-[12px] py-[7px] border border-[var(--border-subtle)] font-mono font-medium text-[10px] tracking-[0.1em] uppercase text-[var(--text-secondary)]"
                >
                  {c}
                </span>
              ))}
            </div>
            <ButtonLink href="/contact" variant="primary">
              Start a project like this
            </ButtonLink>
          </div>
          <div className="min-w-0 flex flex-col gap-[22px] text-[clamp(14px,1.32vw,15.5px)] leading-[1.64] text-[var(--text-secondary)]">
            {proj.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      <RelatedLinks
        projects={relatedProjectsForProject(proj.id)}
        services={servicesForProject(proj.id)}
        posts={relatedPosts}
      />

      {proj.faqs && (
        <section data-faq-end="1" className="bg-[var(--brand)] text-[var(--text-on-brand)] pt-[clamp(56px,7vw,96px)] pb-[clamp(64px,8vw,112px)]">
          <div className="max-w-[1280px] mx-auto px-[clamp(20px,5vw,48px)]">
            <h2 className="flex items-center gap-[11px] font-mono font-medium text-[11px] tracking-[0.12em] uppercase text-[var(--text-on-brand)] mb-[clamp(24px,3vw,38px)]">
              <span className="w-[4px] h-[1em] bg-[var(--text-on-brand)]" />
              FAQs
            </h2>
            <FaqAccordion items={proj.faqs} />
          </div>
        </section>
      )}
    </main>
  );
}
