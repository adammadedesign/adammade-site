import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type CaseStudyImage = { src: string; alt: string };

export type CaseStudy = {
  slug: string;
  title: string;
  categories: string[];
  year: number;
  liveUrl?: string;
  images: CaseStudyImage[];
  body: string;
};

const DEFAULT_WORK_DIR = path.join(process.cwd(), "content", "work");

export function getAllCaseStudies(dir: string = DEFAULT_WORK_DIR): CaseStudy[] {
  const files = fs.readdirSync(dir).filter((file) => file.endsWith(".md"));

  return files
    .map((file) => parseCaseStudyFile(path.join(dir, file)))
    .sort((a, b) => b.year - a.year);
}

export function getCaseStudy(
  slug: string,
  dir: string = DEFAULT_WORK_DIR
): CaseStudy | null {
  const filePath = path.join(dir, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;
  return parseCaseStudyFile(filePath);
}

function parseCaseStudyFile(filePath: string): CaseStudy {
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const slug = path.basename(filePath, ".md");

  return {
    slug,
    title: data.title,
    categories: data.categories ?? [],
    year: data.year,
    liveUrl: data.liveUrl,
    images: data.images ?? [],
    body: content.trim(),
  };
}
