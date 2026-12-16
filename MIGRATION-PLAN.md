# adammade.com: moving from Webflow to GitHub Pages

## The key finding
Your site has no forms. The project pages come from Webflow's CMS, but they're published as plain HTML, so all 21 pages are effectively static. Webflow builds every animation into its own `webflow.js` file, which runs fine outside Webflow. That covers the preloader, the nav, the custom cursor, parallax, card hovers, sliders and the FAQ. If we keep your published HTML, CSS and JS and download every asset locally, the animations will behave exactly as they do now. Nothing has to be rebuilt by hand. This is basically what Webflow's paid "Export code" would give you.

---

## Phase 1: Capture (done)
- [x] Map every page (21 live pages, 1 broken link). See `_reference/site-inventory.md`
- [x] Inventory all assets (784 files, about 67 MB) and all 110 interactions
- [x] Save the custom GSAP code and CSS (`_reference/`)
- [x] Download every page plus all images, fonts, CSS and JS (819 files, 76 MB), sorted into folders
- [x] Verify the copy: every image, font and script reference resolves to a local file, with zero links left pointing to Webflow's CDN. Tested in a browser: the pages render, the project banners load, Webflow's animation engine and GSAP both run, and the nav menu opens
- [ ] Record your own screen capture of each page as a reference for side-by-side checks (hover states, cursor, nav, scroll effects)

## Phase 2: Build the local copy
1. (Done) The site is already in this folder with this structure:
   ```
   adammade-site/
     index.html          about/index.html   work/index.html   work/skuid/index.html ...
     css/  js/  images/  fonts/  videos/
     _reference/         (notes, not published)
   ```
   Each page goes in its own `index.html` folder, so URLs stay exactly as they are now (`/about`, `/work/skuid`). Your SEO and existing links keep working.
2. (Done) Every asset URL now points at the local files, including the `srcset` images and the CSS `url()` references.
3. (Done) GSAP, SplitType, jQuery and the zoom plugin are saved under `js/`. Google Fonts and Google Analytics still load from Google, which is fine.
4. (Done) Removed the unused reCAPTCHA from every page. Google Analytics stays.
5. (Done) Fixed the capture issues:
   - Three project folders were renamed to match their real titles: `/work/exodus-corp` → `/work/brown-academy`, `/work/logofolio` → `/work/listerhill-credit-union`, `/work/sanctuary` → `/work/ultracart` (images moved too). The old URLs are now small redirect pages, so existing links still land in the right place.
   - The `/work/brown-academy` link now works.
   - Links written as `https://www.adammade.com/...` now use root paths, so they stay on the local copy in Live Server.
   - Added `CNAME` (www.adammade.com) and a `.gitignore` for local backups.
   - Images recompressed (JPEG q82, lossless PNG): 73 MB → 63 MB. Originals kept in `_reference/images-original/` (git-ignored). HTML from before the cleanup is in `_reference/backup-html-before-cleanup.tar`.
   - Still open: /blog, /new-homepage, /template/ pages and /401 were never copied, so they simply won't exist after the move.
6. Open the folder in VS Code and run Live Server. Go page by page against your recording.

## Phase 3: Put it on GitHub
1. In GitHub Desktop: File > Add Local Repository > `~/Projects/adammade-site`, then "create a repository". Name it `adammade-site` and publish it under your adammadedesign account.
2. On github.com, open the repo and go to Settings > Pages. Choose "Deploy from a branch", then `main` / root.
3. The `CNAME` file was removed on purpose so the site can be previewed at https://adammadedesign.github.io while you keep building. Before switching DNS, add it back: a file named `CNAME` in the repo root containing just `www.adammade.com` (or type the domain under Settings > Pages > Custom domain, which creates it for you).
4. Note: menu links use root paths like `/about`. They work in Live Server and on www.adammade.com, but not on the `github.io/adammade-site` preview address. To preview before switching DNS, either name the repo `adammadedesign.github.io` or just rely on Live Server.

## Phase 4: Switch the domain (the only step visitors would notice)
1. At your domain registrar:
   - point `www` with a CNAME record to `adammadedesign.github.io`
   - point the root `@` with A records to 185.199.108.153, .109.153, .110.153 and .111.153
2. In Settings > Pages, tick "Enforce HTTPS" once the certificate is issued (it can take up to 24 hours).
3. Check the live site, then cancel the Webflow site plan. Keep it until DNS has fully switched over.

## Later (optional)
- Drop Webflow's runtime and rewrite the interactions in plain GSAP. This gives you a smaller, cleaner codebase but takes real effort. It's only worth doing if you want to keep editing the code by hand.
- Compress the images (67 MB can likely be halved).
