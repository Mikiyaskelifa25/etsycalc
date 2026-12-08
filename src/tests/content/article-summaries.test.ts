import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/content/blog";
import { ARTICLE_SUMMARIES } from "@/content/blog/summaries";

describe("article summaries", () => {
  it("matches the article registry slug, title and order", () => {
    expect(ARTICLE_SUMMARIES.map((a) => a.slug)).toEqual(ARTICLES.map((a) => a.slug));
    expect(ARTICLE_SUMMARIES.map((a) => a.title)).toEqual(ARTICLES.map((a) => a.title));
  });
});
