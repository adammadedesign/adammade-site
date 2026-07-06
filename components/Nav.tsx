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
        aria-hidden={!open}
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
