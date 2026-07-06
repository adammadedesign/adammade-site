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
