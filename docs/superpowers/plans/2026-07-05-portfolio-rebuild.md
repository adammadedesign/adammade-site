# adammade.com Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild adammade.com as a Next.js site with high-end animations, matching the current live site's IA and content, ready to deploy to Vercel and cut over from Webflow.

**Architecture:** Next.js 16 App Router site with file-based markdown content (no CMS), Tailwind v4 for styling, Framer Motion + GSAP/ScrollTrigger + Lenis for animation, a Resend-backed contact API route, deployed via GitHub → Vercel with DNS cutover from GoDaddy.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Framer Motion, GSAP + ScrollTrigger, Lenis, gray-matter, react-markdown, Vitest + React Testing Library, Resend, Vercel, GitHub.

## Global Constraints

- **Amended after Task 1 review:** the project scaffolded on **Next.js 16.2.10** (not the originally planned Next.js 15) — accepted by the user. This brought **Tailwind v4** (theme customization lives in `app/globals.css` via an `@theme` block; there is no `tailwind.config.ts`) and **ESLint 9 flat config** (`eslint.config.mjs`; there is no `.eslintrc.json`). Every later task that mentions `tailwind.config.ts` or `.eslintrc.json` should be read as referring to `app/globals.css`'s `@theme` block / `eslint.config.mjs` instead — see Task 4's amended Step 2.
- Project root: `adammade/site/` (sibling to the `adammade/` asset folders — do not move those folders).
- Keep existing URL structure exactly: `/`, `/work`, `/work/<slug>`, `/about`, `/services`, `/faq`, `/testimonials`, `/shop`, `/contact`. Slugs: `self-walk-imaging`, `copper-caverns`, `alt-route-meals`, `studioscopic`, `homeless-services-division`, `skuid`, `nativemade`, `brown-academy`, `intended-link`, `pie-hole-marketing`.
- No headless CMS. Content lives in `content/**/*.md` files with gray-matter frontmatter, rendered with `react-markdown`. (Refinement of the spec's "MDX" mention — plain markdown + gray-matter is simpler and equally sufficient since no JSX-in-content is needed.)
- No e-commerce/checkout. `/shop` is outbound links only.
- Contact form must not depend on Webflow's form backend — use a Next.js API route + Resend.
- Package manager: npm.
- Automated tests cover pure logic (content loader, email helper) and interactive client components (Nav, Footer, ContactForm) and the contact API route handler. Page composition, scroll animation timing, and overall visual polish are verified manually via the dev server in each task's manual-check step and in the final QA task — these are not meaningfully unit-testable and should not be forced into component tests.
- Domain `adammade.com` stays registered at GoDaddy; only DNS records change.

---

### Task 1: Scaffold the Next.js project — COMPLETE (commit `b92c501`)

**Files (as actually produced — Next.js 16/Tailwind v4/ESLint 9 toolchain, see amended Global Constraints):**
- Create: `site/package.json`, `site/tsconfig.json`, `site/next.config.ts`, `site/postcss.config.mjs`, `site/eslint.config.mjs`, `site/app/layout.tsx`, `site/app/globals.css`, `site/app/page.tsx`, `site/.gitignore`

**Interfaces:**
- Produces: a runnable Next.js 16 (App Router, TypeScript, Tailwind v4) app at `site/`.

- [ ] **Step 1: Run create-next-app**

```bash
cd "/Users/immerse/Documents/Claude/Projects/adammade/site"
npx --yes create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*" --use-npm
```

When prompted about the directory not being empty (it contains the `docs/` folder), confirm to proceed.

- [ ] **Step 2: Verify the dev server boots**

Run: `npm run dev -- -p 3311 &` then `curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311`
Expected: `200`
Then stop the dev server (`kill %1` or the backgrounded PID).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "Scaffold Next.js 15 + TypeScript + Tailwind project"
```

---

### Task 2: Install animation and content libraries, configure Vitest

**Files:**
- Modify: `site/package.json`
- Create: `site/vitest.config.ts`, `site/vitest.setup.ts`

**Interfaces:**
- Produces: `npm test` runs Vitest with jsdom + React Testing Library available to later tasks.

- [ ] **Step 1: Install dependencies**

```bash
npm install framer-motion gsap lenis gray-matter react-markdown
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/node
```

- [ ] **Step 2: Create Vitest config**

```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

```typescript
// vitest.setup.ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 3: Add test script**

Edit `package.json` `"scripts"` to add:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 4: Verify Vitest runs with zero tests**

Run: `npm test`
Expected: exits 0, output says "No test files found" is NOT acceptable — instead proceed to Task 3 first, then re-run. Skip strict verification here; just confirm the command executes without a config error (no need for passing tests yet).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Add animation/content libraries and Vitest test setup"
```

---

### Task 3: Content loader for case studies

**Files:**
- Create: `lib/content.ts`, `lib/content.test.ts`, `lib/__fixtures__/work/example-project.md`

**Interfaces:**
- Produces:
  - `type CaseStudyImage = { src: string; alt: string }`
  - `type CaseStudy = { slug: string; title: string; categories: string[]; year: number; liveUrl?: string; images: CaseStudyImage[]; body: string }`
  - `function getAllCaseStudies(dir?: string): CaseStudy[]`
  - `function getCaseStudy(slug: string, dir?: string): CaseStudy | null`
- Consumed by: Task 10 (work index), Task 11 (case study page), Task 9 (home page featured projects).

- [ ] **Step 1: Write the fixture file used only by tests**

```markdown
---
title: "Example Project"
categories: ["Branding", "Web Design"]
year: 2021
liveUrl: "https://example.com"
images:
  - src: "/images/example-1.jpg"
    alt: "Example homepage screenshot"
---

This is the example project body text used for testing the content loader.
```

Save as `lib/__fixtures__/work/example-project.md`.

- [ ] **Step 2: Write the failing tests**

```typescript
// lib/content.test.ts
import { describe, it, expect } from "vitest";
import path from "path";
import { getAllCaseStudies, getCaseStudy } from "./content";

const FIXTURES = path.join(__dirname, "__fixtures__", "work");

describe("getAllCaseStudies", () => {
  it("parses every markdown file in the given directory", () => {
    const studies = getAllCaseStudies(FIXTURES);
    expect(studies).toHaveLength(1);
    expect(studies[0].slug).toBe("example-project");
    expect(studies[0].title).toBe("Example Project");
    expect(studies[0].categories).toEqual(["Branding", "Web Design"]);
    expect(studies[0].year).toBe(2021);
    expect(studies[0].liveUrl).toBe("https://example.com");
    expect(studies[0].images).toEqual([
      { src: "/images/example-1.jpg", alt: "Example homepage screenshot" },
    ]);
    expect(studies[0].body).toContain("example project body text");
  });
});

describe("getCaseStudy", () => {
  it("returns the matching case study by slug", () => {
    const study = getCaseStudy("example-project", FIXTURES);
    expect(study?.title).toBe("Example Project");
  });

  it("returns null when the slug does not exist", () => {
    const study = getCaseStudy("does-not-exist", FIXTURES);
    expect(study).toBeNull();
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test -- content.test.ts`
Expected: FAIL — `./content` has no exported member `getAllCaseStudies`/`getCaseStudy` (module not found).

- [ ] **Step 4: Implement the content loader**

```typescript
// lib/content.ts
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type CaseStudyImage = { src: string; alt: string };

export type CaseStudy = {
  slug: string;
  title: string;
  categories: string[];
  year: number;
  liveUrl?: string;
  images: CaseStudyImage[];
  body: string;
};

const DEFAULT_WORK_DIR = path.join(process.cwd(), "content", "work");

export function getAllCaseStudies(dir: string = DEFAULT_WORK_DIR): CaseStudy[] {
  const files = fs.readdirSync(dir).filter((file) => file.endsWith(".md"));

  return files
    .map((file) => parseCaseStudyFile(path.join(dir, file)))
    .sort((a, b) => b.year - a.year);
}

export function getCaseStudy(
  slug: string,
  dir: string = DEFAULT_WORK_DIR
): CaseStudy | null {
  const filePath = path.join(dir, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;
  return parseCaseStudyFile(filePath);
}

function parseCaseStudyFile(filePath: string): CaseStudy {
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const slug = path.basename(filePath, ".md");

  return {
    slug,
    title: data.title,
    categories: data.categories ?? [],
    year: data.year,
    liveUrl: data.liveUrl,
    images: data.images ?? [],
    body: content.trim(),
  };
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm test -- content.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 6: Commit**

```bash
git add lib/content.ts lib/content.test.ts lib/__fixtures__
git commit -m "Add markdown-backed content loader for case studies"
```

---

### Task 4: Global layout, fonts, and design tokens

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css`

**Interfaces:**
- Produces: root `<html>`/`<body>` shell all pages render inside; Tailwind theme tokens (`brand` color, `display` font) usable by every later component.

**Note (amended after Task 1 review):** this project is on Tailwind v4, which has no `tailwind.config.ts` — theme tokens are declared directly in `app/globals.css` via an `@theme` block, and Tailwind auto-detects content paths (no `content` array needed).

**Note (amended after user font decision):** the display font is the user's own licensed **Italian Plate No2 Extracondensed** (Regular weight only), a local webfont already copied to `/Users/immerse/Documents/Claude/Projects/adammade/Assets/Fonts/Italian Plate No2 Extracondensed/webfont/ItalianPlateNo2Extracondensed-Regular.woff2` (and a `.woff` fallback alongside it). The body font is **Inter** from Google Fonts (a safe placeholder — the user may swap it later). Load both via `next/font`, not raw `<link>`/`@font-face` tags.

- [ ] **Step 1: Copy the display font into the project and install it via next/font/local**

```bash
mkdir -p public/fonts/italian-plate
cp -v "/Users/immerse/Documents/Claude/Projects/adammade/Assets/Fonts/Italian Plate No2 Extracondensed/webfont/ItalianPlateNo2Extracondensed-Regular.woff2" public/fonts/italian-plate/
cp -v "/Users/immerse/Documents/Claude/Projects/adammade/Assets/Fonts/Italian Plate No2 Extracondensed/webfont/ItalianPlateNo2Extracondensed-Regular.woff" public/fonts/italian-plate/
```

Manual check: `ls public/fonts/italian-plate` shows both files.

- [ ] **Step 2: Register design tokens in `app/globals.css`'s `@theme` block**

Keep the existing `@import "tailwindcss";` line at the top of the file, and the existing `:root`/`@theme inline` blocks that `create-next-app` generated for light/dark background — just add the brand tokens alongside them:

```css
/* app/globals.css — add inside (or alongside) the existing @theme inline block */
@theme inline {
  --color-brand-bg: #0b0b0c;
  --color-brand-fg: #f5f5f0;
  --color-brand-accent: #c8402c;
  --font-display: var(--font-display-src), sans-serif;
  --font-body: var(--font-body-src), sans-serif;
}
```

This makes `bg-brand-bg`, `text-brand-fg`, `text-brand-accent`, `font-display`, and `font-body` available as Tailwind utility classes everywhere, the same as if they'd come from a `tailwind.config.ts` theme extension. `--font-display-src` and `--font-body-src` are supplied at runtime by `next/font`'s `variable` option, set up in Step 3.

(Exact hex values above are placeholders pulled from a generic dark portfolio palette — swap in the real brand colors from `Branding/` once available; note this in the PR description, it does not block functionality.)

- [ ] **Step 3: Update root layout — load both fonts via next/font and wire up providers**

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Inter } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import LenisProvider from "@/components/LenisProvider";
import PageTransition from "@/components/PageTransition";

const display = localFont({
  src: [
    {
      path: "../public/fonts/italian-plate/ItalianPlateNo2Extracondensed-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/italian-plate/ItalianPlateNo2Extracondensed-Regular.woff",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-display-src",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body-src",
  display: "swap",
});

export const metadata: Metadata = {
  title: "adammade — Strong Design. Built to Last.",
  description:
    "Adam Tetzlaff is a freelance product designer in Chattanooga, TN, turning complex design problems into simple and beautiful solutions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="bg-brand-bg text-brand-fg font-body antialiased">
        <LenisProvider>
          <Nav />
          <PageTransition>{children}</PageTransition>
          <Footer />
        </LenisProvider>
      </body>
    </html>
  );
}
```

This references `Nav`, `Footer`, `LenisProvider`, `PageTransition` which don't exist yet — that's expected; Task 5, 6, and 7 create them next. Don't run the dev server successfully until those tasks land.

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css public/fonts
git commit -m "Add root layout, design tokens, and brand fonts"
```

---

### Task 5: Nav component

**Files:**
- Create: `components/Nav.tsx`, `components/Nav.test.tsx`

**Interfaces:**
- Consumes: none.
- Produces: `export default function Nav(): JSX.Element` — rendered once in `app/layout.tsx` (Task 4).

- [ ] **Step 1: Write the failing test**

```tsx
// components/Nav.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import Nav from "./Nav";

describe("Nav", () => {
  it("renders all primary navigation links", () => {
    render(<Nav />);
    const labels = ["Work", "About", "Services", "FAQ", "Testimonials", "Shop", "Say Hello"];
    for (const label of labels) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
  });

  it("toggles the mobile menu open and closed", async () => {
    const user = userEvent.setup();
    render(<Nav />);
    const toggle = screen.getByRole("button", { name: /menu/i });
    expect(screen.getByTestId("mobile-menu")).toHaveAttribute("data-open", "false");
    await user.click(toggle);
    expect(screen.getByTestId("mobile-menu")).toHaveAttribute("data-open", "true");
    await user.click(toggle);
    expect(screen.getByTestId("mobile-menu")).toHaveAttribute("data-open", "false");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Nav.test.tsx`
Expected: FAIL — cannot find module `./Nav`.

- [ ] **Step 3: Implement Nav**

```tsx
// components/Nav.tsx
"use client";

import Link from "next/link";
import { useState } from "react";

const LINKS = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/faq", label: "FAQ" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Say Hello" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 md:px-12">
      <Link href="/" className="font-display text-lg tracking-wide">
        adammade
      </Link>

      <nav className="hidden md:flex gap-8">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="text-sm uppercase tracking-wide">
            {link.label}
          </Link>
        ))}
      </nav>

      <button
        aria-label="Menu"
        onClick={() => setOpen((prev) => !prev)}
        className="md:hidden text-sm uppercase"
      >
        {open ? "Close" : "Menu"}
      </button>

      <div
        data-testid="mobile-menu"
        data-open={open}
        className={`md:hidden fixed inset-0 top-[64px] bg-brand-bg flex flex-col gap-6 p-8 transition-transform ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            className="text-2xl font-display"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- Nav.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add components/Nav.tsx components/Nav.test.tsx
git commit -m "Add Nav component with mobile menu toggle"
```

---

### Task 6: Footer component

**Files:**
- Create: `components/Footer.tsx`, `components/Footer.test.tsx`

**Interfaces:**
- Produces: `export default function Footer(): JSX.Element` — rendered once in `app/layout.tsx` (Task 4).

- [ ] **Step 1: Write the failing test**

```tsx
// components/Footer.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Footer from "./Footer";

describe("Footer", () => {
  it("renders the CTA heading and social links", () => {
    render(<Footer />);
    expect(
      screen.getByText(/let's make something meaningful together/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /instagram/i })).toHaveAttribute(
      "href",
      "https://www.instagram.com/adam_tetzlaff/"
    );
    expect(screen.getByRole("link", { name: /dribbble/i })).toHaveAttribute(
      "href",
      "https://dribbble.com/adammade"
    );
  });

  it("renders the current year in the copyright line", () => {
    render(<Footer />);
    const year = new Date().getFullYear().toString();
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Footer.test.tsx`
Expected: FAIL — cannot find module `./Footer`.

- [ ] **Step 3: Implement Footer**

```tsx
// components/Footer.tsx
import Link from "next/link";

const SOCIALS = [
  { href: "https://www.instagram.com/adam_tetzlaff/", label: "Instagram" },
  { href: "https://www.linkedin.com/in/adam-tetzlaff-52718914b/", label: "LinkedIn" },
  { href: "https://dribbble.com/adammade", label: "Dribbble" },
  {
    href: "https://open.spotify.com/user/1282970521?si=fusCX5-URnO-Si7iK4xWjg&nd=1",
    label: "Spotify",
  },
];

export default function Footer() {
  return (
    <footer className="px-6 py-16 md:px-12 md:py-24">
      <h2 className="font-display text-3xl md:text-6xl max-w-3xl">
        Let&apos;s make something meaningful together.
      </h2>

      <Link
        href="/contact"
        className="inline-block mt-8 border border-brand-fg px-6 py-3 uppercase text-sm tracking-wide"
      >
        Say Hello
      </Link>

      <div className="mt-16 flex flex-wrap items-center justify-between gap-6 text-sm">
        <nav className="flex gap-4">
          {SOCIALS.map((social) => (
            <Link key={social.href} href={social.href} target="_blank" rel="noreferrer">
              {social.label}
            </Link>
          ))}
        </nav>
        <p>© {new Date().getFullYear()} adammade. All rights reserved.</p>
      </div>
    </footer>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- Footer.test.tsx`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add components/Footer.tsx components/Footer.test.tsx
git commit -m "Add Footer component with CTA and social links"
```

---

### Task 7: Smooth scroll and page transition providers

**Files:**
- Create: `components/LenisProvider.tsx`, `components/PageTransition.tsx`, `components/Reveal.tsx`

**Interfaces:**
- Produces:
  - `export default function LenisProvider({ children }: { children: React.ReactNode }): JSX.Element`
  - `export default function PageTransition({ children }: { children: React.ReactNode }): JSX.Element`
  - `export default function Reveal({ children }: { children: React.ReactNode }): JSX.Element` (GSAP ScrollTrigger fade/slide-in wrapper, consumed by Task 11's case study template)
- Consumed by: `app/layout.tsx` (Task 4), `components/CaseStudyTemplate.tsx` (Task 11).

No automated test for this task — smooth scroll feel and scroll-triggered animation timing can only be judged by eye in a browser (per Global Constraints). Manual verification happens once Task 9 has a page to view them on.

- [ ] **Step 1: Implement LenisProvider**

```tsx
// components/LenisProvider.tsx
"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export default function LenisProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, []);

  return <>{children}</>;
}
```

- [ ] **Step 2: Implement PageTransition**

```tsx
// components/PageTransition.tsx
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";

export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}
```

- [ ] **Step 3: Implement Reveal**

```tsx
// components/Reveal.tsx
"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      gsap.from(el, {
        opacity: 0,
        y: 40,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return <div ref={ref}>{children}</div>;
}
```

- [ ] **Step 4: Commit**

```bash
git add components/LenisProvider.tsx components/PageTransition.tsx components/Reveal.tsx
git commit -m "Add Lenis smooth scroll, page transition, and GSAP reveal wrapper"
```

---

### Task 8: Home page

**Files:**
- Modify: `app/page.tsx`
- Create: `components/CaseStudyCard.tsx`

**Interfaces:**
- Consumes: `getAllCaseStudies` (Task 3), `Reveal` (Task 7).
- Produces: `export default function CaseStudyCard({ study }: { study: CaseStudy }): JSX.Element`, consumed by Task 9 (work index) too.

No component test — this is a server component composed of already-tested primitives; verify manually via dev server (Step 3 below), consistent with the Global Constraints scoping decision.

- [ ] **Step 1: Implement CaseStudyCard**

```tsx
// components/CaseStudyCard.tsx
import Link from "next/link";
import type { CaseStudy } from "@/lib/content";

export default function CaseStudyCard({ study }: { study: CaseStudy }) {
  return (
    <Link href={`/work/${study.slug}`} className="group block">
      {study.images[0] && (
        <img
          src={study.images[0].src}
          alt={study.images[0].alt}
          className="w-full aspect-[4/3] object-cover"
        />
      )}
      <h3 className="mt-4 font-display text-2xl group-hover:text-brand-accent transition-colors">
        {study.title}
      </h3>
      <p className="text-sm opacity-70">{study.categories.join(" • ")}</p>
    </Link>
  );
}
```

- [ ] **Step 2: Implement the home page**

```tsx
// app/page.tsx
import Link from "next/link";
import { getAllCaseStudies } from "@/lib/content";
import CaseStudyCard from "@/components/CaseStudyCard";
import Reveal from "@/components/Reveal";

export default function Home() {
  const featured = getAllCaseStudies().slice(0, 4);

  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <section>
        <h1 className="font-display text-5xl md:text-8xl max-w-4xl">
          Strong design. Built to last.
        </h1>
        <p className="mt-6 max-w-xl text-lg opacity-80">
          adammade turns complex design problems into simple and beautiful
          solutions — UI/UX, branding, web design, graphic design, and design
          auditing for teams who want work that lasts.
        </p>
      </section>

      <section className="mt-32">
        <h2 className="font-display text-3xl mb-8">Featured Work</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {featured.map((study) => (
            <Reveal key={study.slug}>
              <CaseStudyCard study={study} />
            </Reveal>
          ))}
        </div>
        <Link href="/work" className="inline-block mt-12 uppercase text-sm tracking-wide">
          View all work →
        </Link>
      </section>
    </div>
  );
}
```

- [ ] **Step 3: Manual check — run the dev server and view the home page**

```bash
npm run dev -- -p 3311 &
sleep 2
curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311
```

Expected: `200`. Since `content/work/` has no `.md` files yet (Task 12/13 add them), `featured` will be an empty array and the page should still render without throwing — confirm no 500 error in the terminal output, then stop the server.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx components/CaseStudyCard.tsx
git commit -m "Build home page with hero and featured work grid"
```

---

### Task 9: Work index page

**Files:**
- Create: `app/work/page.tsx`

**Interfaces:**
- Consumes: `getAllCaseStudies` (Task 3), `CaseStudyCard` (Task 8), `Reveal` (Task 7).

- [ ] **Step 1: Implement the work index page**

```tsx
// app/work/page.tsx
import type { Metadata } from "next";
import { getAllCaseStudies } from "@/lib/content";
import CaseStudyCard from "@/components/CaseStudyCard";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Work — adammade",
  description: "Branding, web design, and product design case studies by adammade.",
};

export default function WorkIndex() {
  const studies = getAllCaseStudies();

  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-16">Work</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {studies.map((study) => (
          <Reveal key={study.slug}>
            <CaseStudyCard study={study} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Manual check**

Run: `npm run dev -- -p 3311 &`, then `curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311/work`
Expected: `200`. Stop the server.

- [ ] **Step 3: Commit**

```bash
git add app/work/page.tsx
git commit -m "Add work index page"
```

---

### Task 10: Case study template and dynamic route

**Files:**
- Create: `components/CaseStudyTemplate.tsx`, `app/work/[slug]/page.tsx`

**Interfaces:**
- Consumes: `getAllCaseStudies`, `getCaseStudy`, `CaseStudy` (Task 3), `Reveal` (Task 7).
- Produces: `export default function CaseStudyTemplate({ study }: { study: CaseStudy }): JSX.Element`.

- [ ] **Step 1: Implement CaseStudyTemplate**

```tsx
// components/CaseStudyTemplate.tsx
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import type { CaseStudy } from "@/lib/content";
import Reveal from "@/components/Reveal";

export default function CaseStudyTemplate({ study }: { study: CaseStudy }) {
  return (
    <article className="px-6 md:px-12 pt-32 pb-24">
      <header className="mb-16">
        <h1 className="font-display text-5xl md:text-7xl">{study.title}</h1>
        <p className="mt-4 opacity-70">
          {study.categories.join(" • ")} — {study.year}
        </p>
      </header>

      <div className="prose prose-invert max-w-2xl mb-16">
        <ReactMarkdown>{study.body}</ReactMarkdown>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {study.images.map((image) => (
          <Reveal key={image.src}>
            <img src={image.src} alt={image.alt} className="w-full" />
          </Reveal>
        ))}
      </div>

      {study.liveUrl && (
        <Link
          href={study.liveUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-block mt-16 border border-brand-fg px-6 py-3 uppercase text-sm tracking-wide"
        >
          View Live
        </Link>
      )}
    </article>
  );
}
```

- [ ] **Step 2: Implement the dynamic route**

```tsx
// app/work/[slug]/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCaseStudies, getCaseStudy } from "@/lib/content";
import CaseStudyTemplate from "@/components/CaseStudyTemplate";

export async function generateStaticParams() {
  return getAllCaseStudies().map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  return {
    title: `${study.title} — adammade`,
    description: study.body.slice(0, 155),
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  return <CaseStudyTemplate study={study} />;
}
```

- [ ] **Step 3: Manual check**

This route will 404 for every slug until Task 11/12 add content files — that's expected. Confirm the route compiles: `npm run build` should succeed with zero generated `/work/[slug]` pages (since `content/work/` is still empty) and no TypeScript errors.

Run: `npm run build`
Expected: build succeeds (exit code 0).

- [ ] **Step 4: Commit**

```bash
git add components/CaseStudyTemplate.tsx app/work/[slug]/page.tsx
git commit -m "Add case study template and dynamic route"
```

---

### Task 11: Skuid case study content (exemplar)

**Files:**
- Create: `content/work/skuid.md`

**Interfaces:**
- Consumes: the frontmatter schema from Task 3 (`title`, `categories`, `year`, `liveUrl`, `images`).

- [ ] **Step 1: Source images**

```bash
ls "/Users/immerse/Documents/Claude/Projects/adammade/Web Design/Skuid"
```

Copy the relevant image files into the Next.js project so they're servable:

```bash
mkdir -p "/Users/immerse/Documents/Claude/Projects/adammade/site/public/images/skuid"
cp -v "/Users/immerse/Documents/Claude/Projects/adammade/Web Design/Skuid/"*.* "/Users/immerse/Documents/Claude/Projects/adammade/site/public/images/skuid/" 2>/dev/null || true
```

Manual check: `ls public/images/skuid` shows at least one image. Note the actual filenames for use in the frontmatter `images` list below (the filenames in the snippet are illustrative — replace with what's actually present).

- [ ] **Step 2: Write the content file**

```markdown
---
title: "Skuid"
categories: ["Branding", "Web Design", "Graphic Design"]
year: 2021
liveUrl: "https://www.skuid.com/"
images:
  - src: "/images/skuid/desktop-hero.jpg"
    alt: "Skuid website desktop layout"
  - src: "/images/skuid/mobile-views.jpg"
    alt: "Skuid website mobile views"
  - src: "/images/skuid/social-assets.jpg"
    alt: "Skuid social media marketing assets"
---

Skuid provides tools that allow users to create Salesforce apps faster while
using less code. Their existing demo site looked dated and inconsistent, so I
worked up a new layout, a fresh color palette, and a cohesive hierarchy
across buttons and fonts.

Since launch, work has continued on an ongoing basis — new social media
graphics and marketing collateral to keep the visual language consistent as
Skuid's product evolves.
```

Adjust the `images` `src` paths to match whatever filenames actually exist in `public/images/skuid/` after Step 1.

- [ ] **Step 3: Manual check — build and view the page**

```bash
npm run build
npm run start -- -p 3311 &
sleep 2
curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311/work/skuid
```

Expected: `200`. Stop the server.

- [ ] **Step 4: Commit**

```bash
git add content/work/skuid.md public/images/skuid
git commit -m "Add Skuid case study content"
```

---

### Task 12: Remaining nine case study content files

**Files:**
- Create: `content/work/self-walk-imaging.md`, `content/work/copper-caverns.md`, `content/work/alt-route-meals.md`, `content/work/studioscopic.md`, `content/work/homeless-services-division.md`, `content/work/nativemade.md`, `content/work/brown-academy.md`, `content/work/intended-link.md`, `content/work/pie-hole-marketing.md`

**Interfaces:**
- Consumes: the same frontmatter schema as Task 11.

Repeat the Task 11 pattern for each of the following, sourcing images from the noted local folder (check the folder contents first with `ls`, since exact filenames vary) and writing 1-3 short paragraphs of body copy based on the category/description already known. Where a local asset folder isn't obviously named after the project, check `2023/Case Studies` and `2023/Images` as a fallback.

| Slug | Categories | Local asset folder to check |
| --- | --- | --- |
| `self-walk-imaging` | Web Design, UI/UX, Design Audit, Iconography | `2023/Case Studies`, `2023/Images` |
| `copper-caverns` | Branding, Packaging Design | `Branding/Copper Caverns` |
| `alt-route-meals` | Branding, Packaging Design | `Branding/Alt Route Meals` |
| `studioscopic` | Branding | `2023/Case Studies`, `2023/Images` |
| `homeless-services-division` | Branding | `2023/Case Studies`, `2023/Images` |
| `nativemade` | Branding, Web Design, Apparel Design | `Branding/NativeMade`, `Web Design` (check for a NativeMade subfolder) |
| `brown-academy` | Branding | `Branding/Brown Academy` |
| `intended-link` | Web Design | `Web Design/Intended Link` |
| `pie-hole-marketing` | Branding, Web Design, Illustration | `Web Design/Pie Hole Marketing` |

- [ ] **Step 1: For each slug, list the candidate asset folder**

```bash
ls "/Users/immerse/Documents/Claude/Projects/adammade/Branding/Copper Caverns"
ls "/Users/immerse/Documents/Claude/Projects/adammade/Branding/Alt Route Meals"
ls "/Users/immerse/Documents/Claude/Projects/adammade/Branding/NativeMade"
ls "/Users/immerse/Documents/Claude/Projects/adammade/Branding/Brown Academy"
ls "/Users/immerse/Documents/Claude/Projects/adammade/Web Design/Intended Link"
ls "/Users/immerse/Documents/Claude/Projects/adammade/Web Design/Pie Hole Marketing"
ls "/Users/immerse/Documents/Claude/Projects/adammade/2023/Case Studies"
```

- [ ] **Step 2: Copy each project's images into `public/images/<slug>/`**

```bash
for slug in self-walk-imaging copper-caverns alt-route-meals studioscopic homeless-services-division nativemade brown-academy intended-link pie-hole-marketing; do
  mkdir -p "/Users/immerse/Documents/Claude/Projects/adammade/site/public/images/$slug"
done
```

Then copy the actual files found in Step 1 into each corresponding folder (exact `cp` commands depend on what Step 1 reveals — there is no single command that fits all nine, since folder layouts differ).

- [ ] **Step 3: Write each `content/work/<slug>.md`**, following the Task 11 frontmatter shape exactly (`title`, `categories`, `year`, `liveUrl` if known/applicable, `images` array pointing at the files copied in Step 2), with 1-3 paragraphs of body copy derived from the category description in the table above. Use the current year `2021` only if no better date is known from the asset folder's file dates (`ls -la` shows modification years, e.g. `Copper Caverns` folder is dated 2021, `Brown Academy` 2021, `Alt Route Meals` no date shown — use folder mtime as a reasonable proxy for `year`).

- [ ] **Step 4: Manual check — build and spot-check three of the nine pages**

```bash
npm run build
npm run start -- -p 3311 &
sleep 2
curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311/work/copper-caverns
curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311/work/nativemade
curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311/work/pie-hole-marketing
```

Expected: `200` for all three. Stop the server.

- [ ] **Step 5: Commit**

```bash
git add content/work public/images
git commit -m "Add remaining nine case study content files"
```

---

### Task 13: About page

**Files:**
- Create: `content/about.md`, `app/about/page.tsx`

- [ ] **Step 1: Write the content file**

```markdown
---
title: "Meet the Maker"
mottos:
  - "Overthinking kills progress"
  - "Be Forever Curious"
  - "Stoke the fire"
  - "UI/UX Design focus"
experience:
  - role: "Freelance Product Designer @ IMMERSE"
    years: "2025–present"
    url: "https://www.immerse.com/"
  - role: "Freelance Product Designer @ CLT"
    years: ""
    url: "https://www.cltexam.com/"
  - role: "Freelance Designer @ Skuid"
    years: ""
    url: "https://www.skuid.com/"
  - role: "Lead Designer @ L2D"
    years: ""
    url: "https://www.triptych.co/"
  - role: "Designer @ NativeMade"
    years: ""
    url: "https://nativemade.co/"
  - role: "UX/UI Designer @ Ultracart"
    years: ""
    url: "https://www.ultracart.com/"
---

I'm a problem solver who loves turning tricky issues into beautiful user
experiences. Great design should improve both the way something looks and
the way it works — across web and brand projects alike.

I've been designing since 2012, starting with a BFA in Graphic Design from
the University of Tennessee, and I've been recognized by Awwwards, Logo
Lounge, and FWA along the way. When I'm not designing, I'm probably hiking,
kayaking, biking, or snowboarding — or running my apparel company,
NativeMade.
```

- [ ] **Step 2: Implement the about page**

```tsx
// app/about/page.tsx
import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import ReactMarkdown from "react-markdown";

export const metadata: Metadata = {
  title: "About — adammade",
  description: "Meet Adam Tetzlaff, the maker behind adammade.",
};

export default function AboutPage() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "about.md"), "utf-8");
  const { data, content } = matter(raw);

  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-12">{data.title}</h1>

      <div className="prose prose-invert max-w-2xl mb-16">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>

      <ul className="flex flex-wrap gap-4 mb-16">
        {data.mottos.map((motto: string) => (
          <li key={motto} className="border border-brand-fg px-4 py-2 text-sm uppercase">
            {motto}
          </li>
        ))}
      </ul>

      <h2 className="font-display text-2xl mb-6">Experience</h2>
      <ul className="space-y-2">
        {data.experience.map((job: { role: string; years: string; url: string }) => (
          <li key={job.role}>
            <a href={job.url} target="_blank" rel="noreferrer" className="underline">
              {job.role}
            </a>
            {job.years && <span className="opacity-60"> — {job.years}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

- [ ] **Step 3: Manual check**

Run: `npm run build`
Expected: succeeds with `/about` in the route list.

- [ ] **Step 4: Commit**

```bash
git add content/about.md app/about/page.tsx
git commit -m "Add About page"
```

---

### Task 14: Services page

**Files:**
- Create: `content/services.md`, `app/services/page.tsx`

- [ ] **Step 1: Write the content file**

```markdown
---
title: "Services"
process:
  - "Discovery"
  - "Design"
  - "Iterate"
  - "Launch"
  - "Party Time"
services:
  - name: "Product Design"
    description: "Wireframing, prototyping, layouts, sitemapping, and responsive design for desktop and mobile — focused on how customers interact with digital products."
  - name: "Design Auditing"
    description: "User testing, design analysis, and consulting to identify usability pain points and recommend improvements to existing designs."
  - name: "Brand Identity"
    description: "Comprehensive branding beyond a logo — colors, fonts, messaging, and photography, delivered as logo design, brand research, moodboards, brand guides, and collateral."
  - name: "Graphic Design"
    description: "Visually appealing designs for t-shirts, album covers, marketing campaigns, icons, and menus — including iconography, illustration, typography, and marketing graphics."
partners:
  - "Videography"
  - "Photography"
  - "Web Development"
  - "Animation"
  - "3D Design"
  - "SEO"
  - "Social Media Ads"
---
```

- [ ] **Step 2: Implement the services page**

```tsx
// app/services/page.tsx
import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export const metadata: Metadata = {
  title: "Services — adammade",
  description: "Product design, brand identity, design auditing, and graphic design services from adammade.",
};

export default function ServicesPage() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "services.md"), "utf-8");
  const { data } = matter(raw);

  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-16">{data.title}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        {data.services.map((service: { name: string; description: string }) => (
          <div key={service.name}>
            <h3 className="font-display text-2xl mb-2">{service.name}</h3>
            <p className="opacity-80">{service.description}</p>
          </div>
        ))}
      </div>

      <h2 className="font-display text-2xl mb-4">Also available via trusted partners</h2>
      <p className="opacity-80 mb-16">{data.partners.join(", ")}</p>

      <h2 className="font-display text-2xl mb-4">Process</h2>
      <ol className="flex flex-wrap gap-4">
        {data.process.map((step: string, i: number) => (
          <li key={step} className="border border-brand-fg px-4 py-2 text-sm uppercase">
            {i + 1}. {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
```

- [ ] **Step 3: Manual check**

Run: `npm run build`
Expected: succeeds with `/services` in the route list.

- [ ] **Step 4: Commit**

```bash
git add content/services.md app/services/page.tsx
git commit -m "Add Services page"
```

---

### Task 15: FAQ page

**Files:**
- Create: `content/faq.md`, `app/faq/page.tsx`

- [ ] **Step 1: Write the content file**

```markdown
---
title: "FAQ"
items:
  - question: "What's your design process like?"
    answer: "Every project starts with a conversation to understand your goals, followed by research and industry exploration before I present concepts and move through revisions."
  - question: "What services do you offer?"
    answer: "UI/UX design, design auditing, branding, and graphic design — including wireframing, logos, illustration, and packaging."
  - question: "Do you build websites too?"
    answer: "I don't code sites myself, but I coordinate closely with developers who bring designs to life."
  - question: "Can you help with 3D or animation?"
    answer: "Not personally, but I connect clients with specialists for 3D and animation work."
  - question: "What tools do you use?"
    answer: "Figma, Adobe Illustrator, Photoshop, and Webflow."
  - question: "How long do projects take?"
    answer: "Branding projects typically take 1-2 months; website timelines vary by scope."
  - question: "Can you do rush jobs?"
    answer: "Depending on availability, yes — rush fees apply."
  - question: "How do we get started?"
    answer: "A 50% upfront deposit (except hourly work) plus a signed contract."
  - question: "How do you deliver files?"
    answer: "Figma files and an organized Dropbox folder with assets in multiple formats (JPG, PNG, SVG, AI, PDF)."
  - question: "How is pricing structured?"
    answer: "Project-dependent, with a fixed rate preferred over hourly — ongoing clients use hourly rates."
---
```

- [ ] **Step 2: Implement the FAQ page**

```tsx
// app/faq/page.tsx
import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export const metadata: Metadata = {
  title: "FAQ — adammade",
  description: "Answers to common questions about working with adammade.",
};

export default function FaqPage() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "faq.md"), "utf-8");
  const { data } = matter(raw);

  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-16">{data.title}</h1>

      <dl className="max-w-2xl space-y-10">
        {data.items.map((item: { question: string; answer: string }) => (
          <div key={item.question}>
            <dt className="font-display text-xl mb-2">{item.question}</dt>
            <dd className="opacity-80">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
```

- [ ] **Step 3: Manual check**

Run: `npm run build`
Expected: succeeds with `/faq` in the route list.

- [ ] **Step 4: Commit**

```bash
git add content/faq.md app/faq/page.tsx
git commit -m "Add FAQ page"
```

---

### Task 16: Testimonials page

**Files:**
- Create: `content/testimonials.md`, `app/testimonials/page.tsx`

- [ ] **Step 1: Write the content file**

**Amended:** the real testimonials have now been transcribed from the live site (`https://www.adammade.com/testimonials`) — use this exact content, not a placeholder:

```markdown
---
title: "Testimonials"
items:
  - quote: "Highly Recommend Adam! He did an amazing job with our designs and is gifted in explaining his train of thought and overall vision for the project. He nailed every timeline we set and we could not be happier with the results. Look no further than adammade."
    author: "Matt Henley"
    company: "Self Walk LLC"
  - quote: "I had the chance to work with Adam to do a complete brand refresh and new website for my marketing company. From the beginning, Adam was really easy to work with and was able to translate my rough idea of what I wanted into an actual beautiful design and website. I am so, so happy with the final product. Adam has a really great eye for design, is quick to respond to emails, and has made our brand and website feel so fresh and modern. I would absolutely recommend his services!"
    author: "Marco Rio"
    company: "Pie Hole Marketing"
  - quote: "Adam was amazing to work with. He was very patient and professional with me. I am a difficult person to work with too!"
    author: "Suzanne Foster"
    company: "Ramble On Design"
  - quote: "Worked with Adammade on a new website. Adam's design chops are legit, and he was great to work with throughout the process. He's now my go-to design professional."
    author: "Janelle Milodragovich"
    company: "Library X"
  - quote: "Adam is awesome! Very professional and talented. He has a unique system to guide each client through the creative process. He created the perfect design and branding for our new construction start up."
    author: "Jason Dildine"
    company: "Legacy Made"
  - quote: "...I wanted a more elevated, timeless and professional look. Adam was very receptive to what I was going for. I trusted his process and we ended with a final design that I am super happy with! I would highly recommend him to anyone who is looking for the next level of their image. Keep up the great work Adam!"
    author: "Hope Westall"
    company: "Alt Route Meals"
  - quote: "It was great working with Adam! He came to our place, sat down with us, helped us brainstorm a few ideas, then made the magic happen. Loved the design he came up with for us and we've been able to use it on a variety of mediums (shirts, stickers, etc.) Highly recommend this guy!"
    author: "Jacob Carter"
    company: "Mayfly Coffee"
---
```

Note: the Hope Westall quote genuinely starts with "..." on the live site (confirmed via two independent fetches of the live page) — this isn't a transcription error, keep it as-is.

- [ ] **Step 2: Implement the testimonials page**

```tsx
// app/testimonials/page.tsx
import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export const metadata: Metadata = {
  title: "Testimonials — adammade",
  description: "What clients say about working with adammade.",
};

export default function TestimonialsPage() {
  const raw = fs.readFileSync(
    path.join(process.cwd(), "content", "testimonials.md"),
    "utf-8"
  );
  const { data } = matter(raw);

  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-16">{data.title}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {data.items.map((item: { quote: string; author: string; company: string }) => (
          <blockquote key={item.quote}>
            <p className="text-xl font-display mb-4">&ldquo;{item.quote}&rdquo;</p>
            <footer className="opacity-70 text-sm">
              {item.author}
              {item.company && `, ${item.company}`}
            </footer>
          </blockquote>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Manual check**

Run: `npm run build`
Expected: succeeds with `/testimonials` in the route list.

- [ ] **Step 4: Commit**

```bash
git add content/testimonials.md app/testimonials/page.tsx
git commit -m "Add Testimonials page with real client quotes"
```

---

### Task 17: Shop page

**Files:**
- Create: `app/shop/page.tsx`

- [ ] **Step 1: Implement the shop page**

```tsx
// app/shop/page.tsx
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Shop — adammade",
  description: "adammade products and other designed goods.",
};

const SHOPS = [
  { name: "NativeMade", href: "https://nativemade.co/" },
  { name: "Cotton Bureau", href: "https://cottonbureau.com/people/adam-tetzlaff" },
];

export default function ShopPage() {
  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-8">Shop</h1>
      <p className="max-w-xl opacity-80 mb-16">
        adammade products and other designed goods, available through these
        partner shops.
      </p>

      <ul className="space-y-6">
        {SHOPS.map((shop) => (
          <li key={shop.href}>
            <Link
              href={shop.href}
              target="_blank"
              rel="noreferrer"
              className="font-display text-2xl underline"
            >
              {shop.name} →
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

Verify the Cotton Bureau URL is Adam's actual shop link before launch — the live-site scrape confirmed a "personalized shop link" exists but didn't capture the exact URL; check `https://www.adammade.com/shop` directly and copy the real `href`.

- [ ] **Step 2: Manual check**

Run: `npm run build`
Expected: succeeds with `/shop` in the route list.

- [ ] **Step 3: Commit**

```bash
git add app/shop/page.tsx
git commit -m "Add Shop page with outbound partner links"
```

---

### Task 18: Contact form and API route

**Files:**
- Create: `components/ContactForm.tsx`, `components/ContactForm.test.tsx`, `app/contact/page.tsx`, `app/api/contact/route.ts`, `app/api/contact/route.test.ts`, `lib/email.ts`

**Interfaces:**
- Produces:
  - `export async function sendContactEmail(input: { name: string; email: string; message: string }): Promise<void>` (`lib/email.ts`)
  - `POST` handler at `app/api/contact/route.ts` accepting JSON `{ name, email, message, company }` (`company` is the honeypot field — must be empty)

- [ ] **Step 1: Install Resend**

```bash
npm install resend
```

- [ ] **Step 2: Write the failing email helper test**

```typescript
// lib/email.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const sendMock = vi.fn().mockResolvedValue({ data: { id: "email_123" }, error: null });

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: sendMock },
  })),
}));

import { sendContactEmail } from "./email";

beforeEach(() => {
  sendMock.mockClear();
  process.env.RESEND_API_KEY = "test-key";
});

describe("sendContactEmail", () => {
  it("sends an email with the submitted fields", async () => {
    await sendContactEmail({
      name: "Jane Doe",
      email: "jane@example.com",
      message: "Let's work together.",
    });

    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "adam@immerse.online",
        subject: expect.stringContaining("Jane Doe"),
        text: expect.stringContaining("Let's work together."),
      })
    );
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm test -- email.test.ts`
Expected: FAIL — `./email` module not found.

- [ ] **Step 4: Implement the email helper**

```typescript
// lib/email.ts
import { Resend } from "resend";

export async function sendContactEmail(input: {
  name: string;
  email: string;
  message: string;
}) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: "adammade contact form <contact@adammade.com>",
    to: "adam@immerse.online",
    replyTo: input.email,
    subject: `New message from ${input.name}`,
    text: `${input.message}\n\nFrom: ${input.name} <${input.email}>`,
  });
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npm test -- email.test.ts`
Expected: PASS

- [ ] **Step 6: Write the failing API route test**

```typescript
// app/api/contact/route.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";

const sendContactEmailMock = vi.fn().mockResolvedValue(undefined);
vi.mock("@/lib/email", () => ({ sendContactEmail: sendContactEmailMock }));

import { POST } from "./route";

beforeEach(() => {
  sendContactEmailMock.mockClear();
});

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json" },
  });
}

describe("POST /api/contact", () => {
  it("sends the email and returns 200 for a valid submission", async () => {
    const res = await POST(
      makeRequest({ name: "Jane", email: "jane@example.com", message: "Hi", company: "" })
    );
    expect(res.status).toBe(200);
    expect(sendContactEmailMock).toHaveBeenCalledWith({
      name: "Jane",
      email: "jane@example.com",
      message: "Hi",
    });
  });

  it("rejects the submission when the honeypot field is filled", async () => {
    const res = await POST(
      makeRequest({ name: "Bot", email: "bot@example.com", message: "spam", company: "filled" })
    );
    expect(res.status).toBe(400);
    expect(sendContactEmailMock).not.toHaveBeenCalled();
  });

  it("returns 400 when required fields are missing", async () => {
    const res = await POST(makeRequest({ name: "", email: "", message: "", company: "" }));
    expect(res.status).toBe(400);
  });
});
```

- [ ] **Step 7: Run test to verify it fails**

Run: `npm test -- route.test.ts`
Expected: FAIL — `./route` has no exported member `POST`.

- [ ] **Step 8: Implement the API route**

```typescript
// app/api/contact/route.ts
import { NextResponse } from "next/server";
import { sendContactEmail } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, email, message, company } = body as {
    name?: string;
    email?: string;
    message?: string;
    company?: string;
  };

  if (company) {
    return NextResponse.json({ error: "Rejected" }, { status: 400 });
  }

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  await sendContactEmail({ name, email, message });

  return NextResponse.json({ ok: true }, { status: 200 });
}
```

- [ ] **Step 9: Run test to verify it passes**

Run: `npm test -- route.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 10: Write the failing ContactForm component test**

```tsx
// components/ContactForm.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ContactForm from "./ContactForm";

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({ ok: true });
});

describe("ContactForm", () => {
  it("submits name, email, and message to /api/contact", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.type(screen.getByLabelText(/name/i), "Jane Doe");
    await user.type(screen.getByLabelText(/email/i), "jane@example.com");
    await user.type(screen.getByLabelText(/message/i), "Let's talk.");
    await user.click(screen.getByRole("button", { name: /send/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "/api/contact",
        expect.objectContaining({ method: "POST" })
      );
    });

    expect(screen.getByText(/thanks/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 11: Run test to verify it fails**

Run: `npm test -- ContactForm.test.tsx`
Expected: FAIL — cannot find module `./ContactForm`.

- [ ] **Step 12: Implement ContactForm**

```tsx
// components/ContactForm.tsx
"use client";

import { useState, type FormEvent } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        message: form.get("message"),
        company: form.get("company"),
      }),
    });

    setStatus(res.ok ? "sent" : "error");
  }

  if (status === "sent") {
    return <p className="text-xl">Thanks — I&apos;ll get back to you soon.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-6">
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div>
        <label htmlFor="name" className="block text-sm uppercase mb-2">
          Name
        </label>
        <input id="name" name="name" required className="w-full bg-transparent border-b border-brand-fg py-2" />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm uppercase mb-2">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="w-full bg-transparent border-b border-brand-fg py-2"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm uppercase mb-2">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          className="w-full bg-transparent border-b border-brand-fg py-2"
        />
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="border border-brand-fg px-6 py-3 uppercase text-sm tracking-wide"
      >
        {status === "sending" ? "Sending…" : "Send"}
      </button>

      {status === "error" && (
        <p className="text-sm text-brand-accent">Something went wrong — please try again.</p>
      )}
    </form>
  );
}
```

- [ ] **Step 13: Run test to verify it passes**

Run: `npm test -- ContactForm.test.tsx`
Expected: PASS

- [ ] **Step 14: Implement the contact page**

```tsx
// app/contact/page.tsx
import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Say Hello — adammade",
  description: "Get in touch with adammade about your next project.",
};

export default function ContactPage() {
  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-12">Say Hello</h1>
      <ContactForm />
    </div>
  );
}
```

- [ ] **Step 15: Run the full test suite**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 16: Commit**

```bash
git add lib/email.ts lib/email.test.ts components/ContactForm.tsx components/ContactForm.test.tsx app/contact/page.tsx app/api/contact/route.ts app/api/contact/route.test.ts
git commit -m "Add contact form, API route, and Resend email integration"
```

---

### Task 19: SEO — sitemap, robots, and Vercel Analytics

**Files:**
- Create: `app/sitemap.ts`, `app/robots.ts`
- Modify: `app/layout.tsx`, `package.json`

**Interfaces:**
- Consumes: `getAllCaseStudies` (Task 3).

- [ ] **Step 1: Install Vercel Analytics**

```bash
npm install @vercel/analytics
```

- [ ] **Step 2: Implement the sitemap**

```typescript
// app/sitemap.ts
import type { MetadataRoute } from "next";
import { getAllCaseStudies } from "@/lib/content";

const BASE_URL = "https://www.adammade.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/work",
    "/about",
    "/services",
    "/faq",
    "/testimonials",
    "/shop",
    "/contact",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
  }));

  const workRoutes = getAllCaseStudies().map((study) => ({
    url: `${BASE_URL}/work/${study.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...workRoutes];
}
```

- [ ] **Step 3: Implement robots.ts**

```typescript
// app/robots.ts
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: "https://www.adammade.com/sitemap.xml",
  };
}
```

- [ ] **Step 4: Add the Analytics component to the root layout**

```tsx
// app/layout.tsx
import { Analytics } from "@vercel/analytics/react";
// ...inside the <body>, as the last child before </body>:
        <Analytics />
```

(Insert the import at the top of the file alongside the other imports, and `<Analytics />` as the final line inside `<body>`, after `<Footer />`.)

- [ ] **Step 5: Manual check**

```bash
npm run build
npm run start -- -p 3311 &
sleep 2
curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311/sitemap.xml
curl -sS -o /dev/null -w "%{http_code}\n" http://localhost:3311/robots.txt
```

Expected: `200` for both. Stop the server.

- [ ] **Step 6: Commit**

```bash
git add app/sitemap.ts app/robots.ts app/layout.tsx package.json package-lock.json
git commit -m "Add sitemap, robots.txt, and Vercel Analytics"
```

---

### Task 20: Push to GitHub

**Files:** none (repo-level operation)

- [ ] **Step 1: Checkpoint — confirm GitHub account and repo before touching remotes**

**Do not run any `git remote` or `git push` command until the user has explicitly confirmed this step.** Ask the user directly (this was an explicit standing instruction from the user earlier in this project):

> "Do you have a GitHub account? If not, create one free at github.com/signup. Once you're logged in, create a new **private** repository (e.g. named `adammade-site`) — don't initialize it with a README, .gitignore, or license, since this local repo already has commits. Paste me the repo URL (it'll look like `https://github.com/<username>/adammade-site.git`) once it's created."

Wait for the user's reply with the repo URL before proceeding to Step 2.

- [ ] **Step 2: Add the remote and push**

```bash
cd "/Users/immerse/Documents/Claude/Projects/adammade/site"
git remote add origin <REPO_URL_FROM_USER>
git branch -M main
git push -u origin main
```

- [ ] **Step 3: Verify**

Ask the user to refresh the GitHub repo page and confirm all commits/files are visible.

---

### Task 21: Deploy to Vercel and connect the domain

**Files:** none (hosting configuration)

- [ ] **Step 1: Guide the user through Vercel project creation**

Ask the user to:
1. Go to vercel.com and sign up/log in (free "Hobby" tier is sufficient — no payment needed).
2. Click "Add New… → Project", select "Import Git Repository", and choose the GitHub repo from Task 20.
3. Leave the default Next.js build settings as-is and click "Deploy".

- [ ] **Step 2: Add environment variables in Vercel**

Ask the user to go to the Vercel project's Settings → Environment Variables and add `RESEND_API_KEY` (from their Resend account — free tier covers low-volume contact form traffic) for the Production environment, then redeploy.

- [ ] **Step 3: Confirm the preview deployment works**

Ask the user to open the `*.vercel.app` URL Vercel provides and click through Home, Work, a couple of case studies, About, Services, FAQ, Testimonials, Shop, and Contact (submitting a real test message to confirm the email arrives).

- [ ] **Step 4: Connect the custom domain**

Ask the user to go to Vercel project Settings → Domains, add `adammade.com` and `www.adammade.com`. Vercel will display the exact A record (for the apex domain) and CNAME record (for `www`) to add.

- [ ] **Step 5: Update DNS at GoDaddy**

Ask the user to log into GoDaddy → My Products → DNS for `adammade.com`, and add/update the A and CNAME records exactly as shown by Vercel in Step 4 (do not delete other unrelated records like MX/email records if any exist — only touch the A/CNAME records Vercel specifies). DNS propagation can take a few minutes up to 48 hours; Vercel's domain settings page will show a green checkmark once it's verified and SSL is issued.

- [ ] **Step 6: Confirm the live domain**

Once Vercel shows the domain as verified, run: `curl -sS -o /dev/null -w "%{http_code}\n" https://www.adammade.com`
Expected: `200`.

---

### Task 22: Pre-launch QA pass

**Files:** none (verification only)

- [ ] **Step 1: Link check**

For every page, click every internal and external link and confirm none 404 or point to the wrong destination (nav links, footer social links, case study "View Live" links, shop outbound links, "more work" cross-links if implemented).

- [ ] **Step 2: Mobile responsiveness check**

Resize the browser (or use device emulation) to a 375px-wide viewport and check Home, Work index, one case study, and the Contact form for layout breakage.

- [ ] **Step 3: Contact form end-to-end check**

Submit a real message through the live `/contact` page and confirm the email arrives at adam@immerse.online.

- [ ] **Step 4: Lighthouse check**

Run Lighthouse (Chrome DevTools → Lighthouse tab) against the deployed `www.adammade.com` for Performance, Accessibility, Best Practices, and SEO. Note any score below 90 and decide with the user whether it's worth fixing before or after launch.

- [ ] **Step 5: Testimonials and Shop content check**

Confirm the real Cotton Bureau URL (Task 17) has been transcribed from the live site before calling this done — that was flagged as needing manual sourcing. (Testimonial quotes were transcribed and resolved during Task 16 itself.)

- [ ] **Step 6: Final sign-off**

Ask the user to confirm the site looks and behaves as expected, then the Webflow site can be left as a fallback (unpublished or DNS simply no longer pointing to it) rather than deleted immediately, in case a rollback is needed.

---

## Self-Review Notes

- **Spec coverage:** IA/URLs (Task 1-19), stack (Task 1-2), content model (Task 3, 11-17), animation (Task 7-8), contact form (Task 18), hosting/GitHub/Vercel (Task 20-21), domain cutover (Task 21), SEO/analytics (Task 19), QA (Task 22) — all spec sections have a corresponding task.
- **Known content gaps flagged, not hidden:** exact brand hex colors (Task 4) and the real Cotton Bureau URL (Task 17) were not fully captured by the live-site scrape — each task calls this out explicitly with a concrete follow-up action rather than silently shipping guessed content. (Real testimonial quotes were transcribed and resolved directly during Task 16, no longer a gap.)
- **Type consistency:** `CaseStudy`/`CaseStudyImage` types from Task 3 are used identically in Tasks 8, 9, 10, 11-12 with no renamed fields.
