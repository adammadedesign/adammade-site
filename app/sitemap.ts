import type { MetadataRoute } from "next";
import { getAllCaseStudies } from "@/lib/content";

const BASE_URL = "https://www.adammade.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/work",
    "/about",
    "/services",
    "/faq",
    "/testimonials",
    "/shop",
    "/contact",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
  }));

  const workRoutes = getAllCaseStudies().map((study) => ({
    url: `${BASE_URL}/work/${study.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...workRoutes];
}
