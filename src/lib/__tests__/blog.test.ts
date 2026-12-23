import { describe, it, expect } from "vitest";
import { getAllBlogPosts, getBlogField, getBlogPostBySlug } from "../blog";

describe("Engineering Notes blog helper", () => {
  it("returns posts sorted by publishedAt descending with unique slugs", () => {
    const posts = getAllBlogPosts();
    expect(posts.length).toBeGreaterThanOrEqual(3);

    const slugs = new Set(posts.map((p) => p.slug));
    expect(slugs.size).toBe(posts.length);

    for (let i = 1; i < posts.length; i++) {
      expect(posts[i - 1].publishedAt >= posts[i].publishedAt).toBe(true);
    }
  });

  it("looks up posts by slug and resolves localized fields", () => {
    const post = getBlogPostBySlug("astro-ssr-supabase-rls-architecture");
    expect(post).not.toBeNull();
    if (!post) return;

    expect(getBlogField(post, "title", "en")).toContain("Astro SSR");
    expect(getBlogField(post, "title", "id")).toContain("Astro SSR");
    expect(getBlogPostBySlug("non-existent-slug")).toBeNull();
  });
});
