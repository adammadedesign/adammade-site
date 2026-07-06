import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export const metadata: Metadata = {
  title: "Services — adammade",
  description: "Product design, brand identity, design auditing, and graphic design services from adammade.",
};

export default function ServicesPage() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "services.md"), "utf-8");
  const { data } = matter(raw);

  return (
    <div className="px-6 md:px-12 pt-32 pb-24">
      <h1 className="font-display text-5xl md:text-7xl mb-16">{data.title}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        {data.services.map((service: { name: string; description: string }) => (
          <div key={service.name}>
            <h3 className="font-display text-2xl mb-2">{service.name}</h3>
            <p className="opacity-80">{service.description}</p>
          </div>
        ))}
      </div>

      <h2 className="font-display text-2xl mb-4">Also available via trusted partners</h2>
      <p className="opacity-80 mb-16">{data.partners.join(", ")}</p>

      <h2 className="font-display text-2xl mb-4">Process</h2>
      <ol className="flex flex-wrap gap-4">
        {data.process.map((step: string, i: number) => (
          <li key={step} className="border border-brand-fg px-4 py-2 text-sm uppercase">
            {i + 1}. {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
