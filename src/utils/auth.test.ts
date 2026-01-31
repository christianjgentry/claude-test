import { describe, it, expect } from "vitest";
import { hashPassword } from "./auth";

describe("hashPassword", () => {
  it("produces a 64-character hex string", async () => {
    const hash = await hashPassword("mypassword");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is deterministic (same input → same output)", async () => {
    const hash1 = await hashPassword("test123");
    const hash2 = await hashPassword("test123");
    expect(hash1).toBe(hash2);
  });

  it("matches a known SHA-256 value", async () => {
    // SHA-256 of "password" is well-known
    const hash = await hashPassword("password");
    expect(hash).toBe(
      "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8"
    );
  });

  it("handles empty string", async () => {
    const hash = await hashPassword("");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    // SHA-256 of "" is known
    expect(hash).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
  });

  it("produces different hashes for different inputs", async () => {
    const hash1 = await hashPassword("password1");
    const hash2 = await hashPassword("password2");
    expect(hash1).not.toBe(hash2);
  });
});
