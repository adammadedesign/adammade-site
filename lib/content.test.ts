import { describe, it, expect } from "vitest";
import path from "path";
import { getAllCaseStudies, getCaseStudy } from "./content";

const FIXTURES = path.join(__dirname, "__fixtures__", "work");

describe("getAllCaseStudies", () => {
  it("parses every markdown file in the given directory", () => {
    const studies = getAllCaseStudies(FIXTURES);
    expect(studies).toHaveLength(1);
    expect(studies[0].slug).toBe("example-project");
    expect(studies[0].title).toBe("Example Project");
    expect(studies[0].categories).toEqual(["Branding", "Web Design"]);
    expect(studies[0].year).toBe(2021);
    expect(studies[0].liveUrl).toBe("https://example.com");
    expect(studies[0].images).toEqual([
      { src: "/images/example-1.jpg", alt: "Example homepage screenshot" },
    ]);
    expect(studies[0].body).toContain("example project body text");
  });
});

describe("getCaseStudy", () => {
  it("returns the matching case study by slug", () => {
    const study = getCaseStudy("example-project", FIXTURES);
    expect(study?.title).toBe("Example Project");
  });

  it("returns null when the slug does not exist", () => {
    const study = getCaseStudy("does-not-exist", FIXTURES);
    expect(study).toBeNull();
  });
});
