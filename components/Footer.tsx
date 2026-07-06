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
