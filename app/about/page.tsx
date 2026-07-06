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
