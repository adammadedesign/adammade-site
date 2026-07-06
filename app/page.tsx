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
