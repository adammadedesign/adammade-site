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
