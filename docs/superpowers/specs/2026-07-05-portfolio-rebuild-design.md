# adammade.com Rebuild — Design Spec

Date: 2026-07-05

## Background

The current adammade.com portfolio is built on Webflow. Adam wants to move off
Webflow entirely, rebuild with a modern code-based stack that supports
high-end animations/transitions, and self-host. Content edits going forward
will be made by asking Claude Code to change files directly — there is no
requirement for a visual/CMS editing UI.

Two in-progress Webflow drafts exist in the workspace ("adammade 2.0" and
"Adam's Spectacular Site") but were explicitly ruled out as references —
the rebuild is based on the **current live site** only.

## Scope & Information Architecture

Keep the existing IA and URL structure so search rankings and backlinks carry
over. Pages:

- `/` — Home (hero, about blurb, featured projects, work experience/client
  logos, services summary, testimonials, CTA)
- `/work` — Work index (grid of all case studies)
- `/work/<slug>` — 10 case study pages:
  - `self-walk-imaging` — Web Design, UI/UX, Design Audit, Iconography
  - `copper-caverns` — Branding, Packaging Design
  - `alt-route-meals` — Branding, Packaging Design
  - `studioscopic` — Branding
  - `homeless-services-division` — Branding
  - `skuid` — Branding, Web Design, Graphic Design
  - `nativemade` — Branding, Web Design, Apparel Design
  - `brown-academy` — Branding
  - `intended-link` — Web Design
  - `pie-hole-marketing` — Branding, Web Design, Illustration
- `/about` — "Meet the Maker": mission/philosophy, core mottos, work history
  2012–present, awards (Awwwards, Logo Lounge, FWA), client logos
- `/services` — Product Design, Design Auditing, Brand Identity, Graphic
  Design, plus partner services (video, photo, dev, animation, 3D, SEO,
  social ads); 5-phase process (Discovery, Design, Iterate, Launch, Party
  Time)
- `/faq` — Process, pricing structure (50% deposit, fixed-rate preferred),
  timelines, tools used (Figma, Illustrator, Photoshop, Webflow), personal
  bio questions
- `/testimonials` — Client reviews
- `/shop` — Outbound links only (Cotton Bureau, NativeMade) — no checkout
  logic needed
- `/contact` ("Say Hello") — Contact form

Case study page anatomy (from `skuid` reference): project title + type/year,
problem statement with image grid, visual showcase (desktop/mobile/social
images), ongoing-work section, "View Live" CTA linking to the client site,
"More Work" cross-links, footer CTA.

## Tech Stack

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS**
- **Framer Motion** for page transitions, entrance animations, micro-interactions
- **GSAP + ScrollTrigger** for scroll-driven reveals in case studies
- **Lenis** for smooth-scroll feel

## Content Model

File-based content, no headless CMS:

- `content/work/<slug>.mdx` — one file per case study (frontmatter: title,
  category tags, year, live-site URL, image list; body: narrative text)
- `content/about.mdx`, `content/services.mdx`, `content/faq.mdx`,
  `content/testimonials.mdx` — copy for the corresponding pages
- Images/video live under `public/`, referenced via `next/image`

Adding a new case study later = new MDX file + images, no code changes to
components required.

## Contact Form

Next.js API route (`app/api/contact/route.ts`) posting via **Resend** (or
**Web3Forms** as a zero-account fallback) to Adam's inbox, with a honeypot
field for basic spam protection. Webflow's built-in form backend is not
carried over.

## Hosting & Deployment

- Private **GitHub** repo for the `site/` project
- Connected to **Vercel**: push to `main` auto-deploys to production, every
  other branch gets a preview URL for review before merge
- Vercel provides automatic image optimization, free SSL, and a free tier
  sufficient for portfolio-level traffic

## Domain Cutover

- `adammade.com` stays registered at **GoDaddy** — no registrar transfer
- Add Vercel's A/CNAME records to the existing GoDaddy DNS zone, verify the
  domain in Vercel, SSL auto-provisions
- Webflow site (on the CMS plan) stays live/untouched until DNS is flipped,
  giving an instant rollback path (revert DNS records) if needed

## SEO & Analytics Continuity

- Recreate meta titles/descriptions/OG images per page
- `sitemap.xml` + `robots.txt` via Next.js built-ins
- Resubmit sitemap to the existing Google Search Console property (same URL
  structure, so rankings should carry over)
- Add **Vercel Analytics** (or Plausible) since Webflow analytics won't
  transfer

## Pre-Launch QA

Before flipping DNS: verify every case study page, all internal/external
links, mobile responsiveness, contact form end-to-end delivery, and run
Lighthouse for performance/accessibility.

## Project Location

Code lives in `adammade/site/` (this directory), separate from the
`adammade/` parent folder's design assets (Branding, Web Design, Assets,
2023 case study source files), which remain available as reference material
for copy, logos, fonts, and images during implementation.

## Out of Scope

- No headless CMS / visual content editor
- No e-commerce/checkout (Shop stays as outbound links)
- No IA/page restructuring beyond what's listed above
