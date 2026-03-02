import { db } from "./db";
import { users } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export const RESERVED_USERNAMES = new Set([
  "admin", "settings", "api", "login", "signup", "null", "undefined",
  "profile", "help", "support", "fanan", "commissions", "search",
  "terms", "explore", "not-found", "notfound", "about", "contact",
  "home", "feed", "discover", "trending", "popular", "new",
]);

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export function isValidUsernameFormat(handle: string): boolean {
  return USERNAME_REGEX.test(handle);
}

export function isReserved(handle: string): boolean {
  return RESERVED_USERNAMES.has(handle.toLowerCase());
}

function deriveFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const cleaned = local
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 18);
  return cleaned;
}

function randomSuffix(): string {
  return String(Math.floor(Math.random() * 90) + 10);
}

async function isUsernameTaken(handle: string): Promise<boolean> {
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, handle));
  return !!existing;
}

export async function generateUsername(
  email: string,
  existingUserId?: string
): Promise<string | null> {
  let base = deriveFromEmail(email);

  if (base.length < 3) {
    base = (base + "user").slice(0, 18);
  }

  const candidates: string[] = [base];
  for (let i = 0; i < 5; i++) {
    candidates.push(base.slice(0, 18) + randomSuffix());
  }

  for (const candidate of candidates) {
    if (!isValidUsernameFormat(candidate)) continue;
    if (isReserved(candidate)) continue;

    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, candidate));

    if (!existing || existing.id === existingUserId) {
      return candidate;
    }
  }

  return null;
}

export async function runUsernameMigration(): Promise<void> {
  await db.execute(
    sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS username varchar(20) UNIQUE`
  );

  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS "IDX_users_username" ON users (username)`
  );

  const usersWithoutHandle = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(sql`username IS NULL`);

  for (const user of usersWithoutHandle) {
    if (!user.email) continue;
    const handle = await generateUsername(user.email, user.id);
    if (handle) {
      await db
        .update(users)
        .set({ username: handle })
        .where(eq(users.id, user.id));
    }
  }
}
