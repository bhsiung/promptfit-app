/**
 * Seed admin user into D1 (local or remote).
 *
 * Usage:
 *   npx tsx tools/seed-admin.ts          # local (via wrangler d1 execute)
 *   npx tsx tools/seed-admin.ts --remote # remote
 *
 * Uses Web Crypto PBKDF2 to hash the password, same as worker/password.ts.
 */

const ITERATIONS = 100_000;
const KEY_LENGTH = 32;
const SALT_LENGTH = 16;

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    keyMaterial,
    KEY_LENGTH * 8
  );
  const hashHex = Array.from(new Uint8Array(derived))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const saltHex = Array.from(salt)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `pbkdf2:${ITERATIONS}:${saltHex}:${hashHex}`;
}

async function main() {
  const isRemote = process.argv.includes("--remote");
  const email = "admin@promptfit.coach";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    console.error("ADMIN_PASSWORD env var is required. Set it in .dev.vars or pass inline.");
    process.exit(1);
  }
  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(password);

  // Escape single quotes in hash (shouldn't have any, but safe)
  const safeHash = passwordHash.replace(/'/g, "''");

  const sql = `INSERT INTO users (id, email, password_hash, display_name, tier) VALUES ('${id}', '${email}', '${safeHash}', 'Admin', 'pro') ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash;`;

  const { execSync } = await import("child_process");
  const flag = isRemote ? "--remote" : "--local";
  const cmd = `npx wrangler d1 execute promptfit-db ${flag} --command "${sql}"`;

  console.log(`Seeding admin user (${isRemote ? "remote" : "local"})...`);
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);

  try {
    execSync(cmd, { stdio: "inherit", cwd: process.cwd() });
    console.log("Done.");
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
}

main();
