/** Search-facing titles. The on-page title ("Corporate Video") is a design
 * headline; on its own it leaves out the words people search with
 * ("corporate video production london"), so every service gets a full title
 * here. A slug missing from the map falls back to "X | Klaxon Studio". */
export const SEO_TITLES: Record<string, string> = {
  // Production
  ideation: "Video Ideation & Creative Development | Klaxon Studio",
  "production-management": "Video Production Management London | Klaxon Studio",
  directing: "Video Directing Services | Klaxon Studio London",
  filming: "Video Filming Services | Klaxon Studio London",
  "podcast-recording": "Podcast Recording Services London | Klaxon Studio",
  editing: "Video Editing Services | Klaxon Studio London",
  "colour-grading": "Colour Grading Services London | Klaxon Studio",
  "sound-design": "Sound Design Services | Klaxon Studio London",
  "delivery-versioning": "Video Delivery & Versioning | Klaxon Studio London",
  "white-labelling": "White Label Video Production UK | Klaxon Studio",
  "uk-production-services": "UK Production Services & Film Fixers | Klaxon Studio",
  "film-crew-hire": "Film Crew Hire London & UK | Klaxon Studio",

  // Content types
  "branded-content": "Branded Content Production London | Klaxon Studio",
  "corporate-video": "Corporate Video Production London | Klaxon Studio",
  "b2b-video": "B2B Video Production Agency London | Klaxon Studio",
  documentary: "Documentary Production Company | Klaxon Studio London",
  product: "Product Video Production | Klaxon Studio London",
  sport: "Sports Video Production | Klaxon Studio London",
  "health-sector": "Healthcare Video Production | Klaxon Studio London",
  podcast: "Podcast Production Company | Klaxon Studio London",
  "social-content": "Social Media Video Production London | Klaxon Studio",
  "explainer-video": "Animated Explainer Video Production London | Klaxon Studio",
  automotive: "Automotive Video Production | Klaxon Studio London",
};

/** Search-facing descriptions. svc.desc is a one-line strapline written for
 * the service tiles; as a search snippet it names neither the service nor the
 * place. These restate what each page's "What's included" list already
 * offers, so they make no claim the page does not. Keep them under 160
 * characters. */
export const SEO_DESCRIPTIONS: Record<string, string> = {
  // Production
  ideation:
    "Video concept development, creative direction, scripting and storyboarding from Klaxon Studio, a video production company in Bermondsey, London.",
  "production-management":
    "Scheduling, budgeting, crewing, location scouting, permits and logistics. Video production management from Klaxon Studio in London.",
  directing:
    "Commercial, documentary and interview directors for hire in London. Creative, on-set and talent direction from Klaxon Studio.",
  filming:
    "Cinematography, camera crews, lighting and sound recording in London and across the UK, from single interviews to multi-camera productions.",
  "podcast-recording":
    "Podcast recording in London, in the studio or on location. Multi-guest recording, audio editing, sound mixing, music and sound design.",
  editing:
    "Video editing and post production in London: editing, colour grading, sound design, motion graphics, VFX, versioning and delivery.",
  "colour-grading":
    "Colour grading for film and video in London: LUT development, HDR, broadcast delivery and multi-format versioning from Klaxon Studio.",
  "sound-design":
    "Sound design and audio post production in London: dialogue editing, Foley, music supervision, mixing and broadcast audio delivery.",
  "delivery-versioning":
    "Multi-format versioning, broadcast delivery, social optimisation, subtitling, captioning and quality control for finished films.",
  "white-labelling":
    "White label video production for UK agencies: an outsourced production partner for overflow, retainers and on-site embedding, under your brand.",
  "uk-production-services":
    "UK production services for international shoots: local crew, fixers, location scouting and permits, equipment, casting and production management.",
  "film-crew-hire":
    "Film crew hire in London and across the UK: DoPs, camera operators, sound, lighting and grip, plus multi-camera and production crews.",

  // Content types
  "branded-content":
    "Branded content and brand film production in London for automotive, FMCG, financial services, sport, hospitality, technology and charity brands.",
  "corporate-video":
    "Corporate video and film production in London: internal comms, leadership messaging, culture and recruitment films, investor relations and training.",
  "b2b-video":
    "B2B video production agency in London: explainer videos, case studies and testimonials, thought leadership, sales enablement and event coverage.",
  documentary:
    "Documentary production in London and across the UK: brand documentaries, short films, observational and biographical films for broadcast and streaming.",
  product:
    "Product video production in London: launch films, e-commerce video, 360 and detail shots, lifestyle filming and social cutdowns.",
  sport:
    "Sports video production in London: athlete profiles, brand and sponsorship content, event and match coverage, broadcast production and social content.",
  "health-sector":
    "Healthcare video production in the UK: patient education, training and CPD, pharmaceutical and public health campaign films from a London studio.",
  podcast:
    "Podcast production company in London: brand podcasts, interview series, panel formats, and narrative and internal podcasts, produced as full series.",
  "social-content":
    "Social media video production in London: short-form video, Reels and TikTok content, campaign and always-on content, and paid social assets.",
  "explainer-video":
    "An explainer video company in London making animated and live action explainers, script first. Animated explainers typically start from around £3,000.",
  automotive:
    "Automotive video production in London: car reviews, vehicle launch films, car-to-car filming, manufacturer and press drive content, and track filming.",
};

/** Search-facing H1s. The default H1 is the short design headline
 * ("Explainer Video."); where Search Console shows a page held back on its
 * main phrase, the H1 carries that phrase instead. The eyebrow above then
 * falls back to the generic label so the phrase is not said twice. */
export const SEO_H1S: Record<string, string> = {
  "explainer-video": "Explainer video production in London",
  "film-crew-hire": "Film crew hire in London and across the UK",
};

/** A run of section copy: plain text, or an internal link. */
export type SeoRun = string | { href: string; text: string };

/** One extra copy section for a service page, written for the search phrase
 * the page is near page one for. Every fact in it already appears elsewhere
 * on the site (the page's own body and FAQs, the case study it links to). */
export const SEO_SECTIONS: Record<string, { heading: string; paragraphs: SeoRun[][] }> = {
  "explainer-video": {
    heading: "An explainer video company in London",
    paragraphs: [
      [
        "We're an explainer video company based in Bermondsey, London. We make explainers for technology and SaaS companies, financial services firms, healthcare organisations and B2B brands whose product or proposition needs unpacking, often as part of wider ",
        { href: "/services/b2b-video", text: "B2B video production" },
        ".",
      ],
      [
        "Every explainer starts with the script. We agree the one thing your audience has to understand, write to it, and only then choose the format: animated explainer video production for abstract ideas, processes and products that can't easily be filmed, live action when trust and real people matter most, or a hybrid of both. Our guide to ",
        { href: "/blog/animation-vs-live-action-explainer-video", text: "animation vs live action explainer videos" },
        " sets out the trade-offs.",
      ],
      [
        "For a sense of how we work, the ",
        { href: "/work/aesme-instructional-video", text: "Aesme instructional series" },
        " was a set of live action films made to be clear for a wide audience and shot to the client's own storyboards. Most explainers land between sixty seconds and two minutes, and a straightforward animated explainer typically starts from around £3,000 to £5,000.",
      ],
    ],
  },
};
