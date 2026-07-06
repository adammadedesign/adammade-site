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
