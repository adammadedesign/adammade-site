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
