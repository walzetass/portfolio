import { describe, it, expect } from "vitest";
import { contactFormSchema, gameSchema, projectSchema } from "../schemas";

describe("Validation schemas", () => {
  it("validates contact form and rejects honeypot spam", () => {
    const valid = contactFormSchema.safeParse({
      name: "Recruiter",
      email: "recruiter@example.com",
      subject: "Engineering Role",
      message: "We would love to discuss an engineering opportunity with you.",
      website: "",
    });
    expect(valid.success).toBe(true);

    const spam = contactFormSchema.safeParse({
      name: "Bot",
      email: "bot@example.com",
      subject: "Buy now",
      message: "Spam message content that is long enough.",
      website: "https://spam.example.com",
    });
    expect(spam.success).toBe(false);
  });

  it("rejects games with embed_enabled=true and unlisted embed_url", () => {
    const res = gameSchema.safeParse({
      title: "Test Game",
      slug: "test-game",
      description: "A test game description that is valid.",
      genre: "puzzle",
      game_status: "playable",
      game_type: "web",
      embed_enabled: true,
      embed_url: "https://untrusted.example.com/embed",
    });
    expect(res.success).toBe(false);
  });

  it("validates project slugs", () => {
    const badSlug = projectSchema.safeParse({
      title: "My Project",
      slug: "My Bad Slug!",
      short_description: "A short description of the project.",
      description: "A longer description of the project.",
      category: "web",
      project_status: "completed",
    });
    expect(badSlug.success).toBe(false);
  });
});
