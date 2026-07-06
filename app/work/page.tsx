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
