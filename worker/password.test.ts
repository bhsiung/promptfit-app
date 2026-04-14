import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing (PBKDF2)", () => {
  it("hashPassword returns pbkdf2 format string", async () => {
    const hash = await hashPassword("test123");
    expect(hash).toMatch(/^pbkdf2:\d+:[0-9a-f]+:[0-9a-f]+$/);
  });

  it("two hashes of the same password differ (unique salts)", async () => {
    const h1 = await hashPassword("samepass");
    const h2 = await hashPassword("samepass");
    expect(h1).not.toBe(h2);
  });

  it("verifyPassword returns true for correct password", async () => {
    const hash = await hashPassword("mypassword");
    expect(await verifyPassword("mypassword", hash)).toBe(true);
  });

  it("verifyPassword returns false for wrong password", async () => {
    const hash = await hashPassword("mypassword");
    expect(await verifyPassword("wrongpassword", hash)).toBe(false);
  });

  it("verifyPassword returns false for empty password", async () => {
    const hash = await hashPassword("mypassword");
    expect(await verifyPassword("", hash)).toBe(false);
  });

  it("verifyPassword returns false for malformed hash", async () => {
    expect(await verifyPassword("test", "not-a-valid-hash")).toBe(false);
    expect(await verifyPassword("test", "")).toBe(false);
    expect(await verifyPassword("test", "bcrypt:foo:bar:baz")).toBe(false);
  });

  it("handles unicode passwords", async () => {
    const hash = await hashPassword("密碼測試🔑");
    expect(await verifyPassword("密碼測試🔑", hash)).toBe(true);
    expect(await verifyPassword("密碼測試", hash)).toBe(false);
  });
});
