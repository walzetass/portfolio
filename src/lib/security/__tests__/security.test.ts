import { describe, it, expect } from "vitest";
import {
  validateEmbedUrl,
  sanitizeSandboxPermissions,
  DEFAULT_SANDBOX_PERMISSIONS,
} from "../embed";
import { validateUploadFile, buildSafeStoragePath } from "../upload";
import { hashClientIdentifier } from "../rate-limit";

describe("Games Lab embed security", () => {
  it("allows exact allowlisted hosts and permitted itch.io subdomains over HTTPS", () => {
    expect(validateEmbedUrl("https://itch.io/embed/12345").valid).toBe(true);
    expect(validateEmbedUrl("https://ihwal.itch.io/my-game").valid).toBe(true);
    expect(validateEmbedUrl("https://play.unity.com/mg/other/demo").valid).toBe(true);
    expect(validateEmbedUrl("https://codepen.io/user/embed/abc").valid).toBe(true);
  });

  it("rejects non-HTTPS, javascript:, and unlisted hosts", () => {
    expect(validateEmbedUrl("http://itch.io/embed/12345").valid).toBe(false);
    expect(validateEmbedUrl("javascript:alert(1)").valid).toBe(false);
    expect(validateEmbedUrl("https://evil.example.com/game").valid).toBe(false);
    expect(validateEmbedUrl("https://evil-itch.io/game").valid).toBe(false);
  });

  it("restricts sandbox permissions to minimal allowlist", () => {
    const sanitized = sanitizeSandboxPermissions([
      "allow-scripts",
      "allow-top-navigation",
      "allow-popups",
    ]);
    expect(sanitized).toEqual(["allow-scripts"]);
    expect(sanitizeSandboxPermissions([])).toEqual(DEFAULT_SANDBOX_PERMISSIONS);
  });
});

describe("Upload validation", () => {
  it("accepts valid images and rejects mismatched extensions or executables", () => {
    expect(
      validateUploadFile(
        { name: "cover.webp", type: "image/webp", size: 1024 * 500 },
        "portfolio-public"
      ).valid
    ).toBe(true);

    expect(
      validateUploadFile(
        { name: "payload.exe", type: "application/x-msdownload", size: 1024 },
        "portfolio-public"
      ).valid
    ).toBe(false);

    expect(
      validateUploadFile(
        { name: "fake.png", type: "image/jpeg", size: 1024 },
        "portfolio-public"
      ).valid
    ).toBe(false);

    expect(
      validateUploadFile(
        { name: "cert.pdf", type: "application/pdf", size: 1024 * 1024 },
        "certificates"
      ).valid
    ).toBe(true);
  });

  it("generates UUID-based safe storage paths", () => {
    const path = buildSafeStoragePath("projects", "webp");
    expect(path).toMatch(/^projects\/[0-9a-f-]{36}\.webp$/);
  });
});

describe("Rate limit identifier hashing", () => {
  it("deterministically hashes IPs using server secret without exposing raw IP", () => {
    const hash1 = hashClientIdentifier("192.168.1.10", "test-secret");
    const hash2 = hashClientIdentifier(" 192.168.1.10 ", "test-secret");
    const hash3 = hashClientIdentifier("192.168.1.11", "test-secret");
    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(hash3);
    expect(hash1).not.toContain("192.168");
  });
});
