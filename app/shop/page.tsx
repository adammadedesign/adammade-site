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
