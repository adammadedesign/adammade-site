# adammade.com inventory (captured 2026-12-15)

## Pages (21 live)
| Path | Title |
|---|---|
| / | adammade - Web Design & Branding |
| /work | Our Work |
| /about | Meet The Maker |
| /services | Services |
| /contact | Say Hello |
| /faq | FAQ |
| /testimonials | Testimonials |
| /shop | Shop |
| /logos | Logos |
| /work/alt-route-meals | Alt Route Meals |
| /work/copper-caverns | Copper Caverns |
| /work/exodus-corp | **Title says "Brown Academy"** |
| /work/homeless-services-division | Homeless Services Division |
| /work/intended-link | Intended Link |
| /work/logofolio | **Title says "Listerhill Credit Union"** |
| /work/nativemade | NativeMade |
| /work/pie-hole-marketing | Pie Hole Marketing |
| /work/sanctuary | **Title says "Ultracart"** |
| /work/self-walk-imaging | Self Walk Imaging |
| /work/skuid | Skuid |
| /work/studioscopic | StudioScopic |

Broken link: something on the site points to /work/brown-academy, which returns 404.
### What Webflow's own data adds (via the Webflow connector)
- The 12 /work/... project pages are **CMS items** (the "Works" collection) built from one template. On the live site they're already plain HTML, so we capture them as-is. Adding a new project later means copying one project folder and editing it.
- There are **other pages that are published but not linked from the nav**, and they're still live:
  - /blog (a CMS blog)
  - /new-homepage (an old draft)
  - /404 (your not-found page)
  - /401 (the password page)
  - three leftover template pages: /template/style-guide, /licensing and /changelog, which are from the Superfolio template the site was built from
  - Suggestion: keep /404, and drop the rest.
- The Webflow asset library has **611 original uploads**. 112 are in a "Logos" folder and 1 is in "Client Logos"; the rest sit at the root. Some of these are probably unused, and the live site only uses what's listed below.
- The site ID is 603bca642534dfffeee4f68e, which is the "adammade" site, not "adammade 2.0".
- No Webflow forms were found.

## Assets
- 784 files on Webflow's CDN, about 67 MB in total (443 of them are responsive size variants)
- 427 JPG, 271 PNG, 49 SVG, 14 WebP, 4 GIF
- Fonts: 7 OTF, 3 WOFF, 3 WOFF2 (self-hosted), plus Google Fonts Montserrat, Poppins, Rubik and League Gothic
- 1 shared stylesheet (273 KB)

## Interactions
- Webflow Interactions (IX2): 110 named animations, 436 triggers (hover in/out 172 each, 33 mouse-move, 16 page load, 16 scroll-in-view)
  - Highlights: Preloader, Nav Open/Close, custom cursor (move, hover, arrow, zoom), parallax and image parallax, horizontal scroll ("Scroll Right"), FAQ accordion, project/logo card hovers, testimonial slider, button hover sets
- Custom GSAP code: split-text word reveals, plus multi-speed scrolling boxes. See custom-code.js
- CSS marquees: .scroll and .scroll-alternate. See custom-code.css
- Image magnifier: imagezoomsl jQuery plugin

## Third-party
Google Analytics G-70VNEVMS82, reCAPTCHA (loaded but unused), jQuery 3.5.1, GSAP 3.11.3, SplitType
