import { cookies } from "next/headers";
import crypto from "crypto";

export const STAFF_COOKIE = "staff_auth";

function expectedToken(): string {
  const secret = process.env.SESSION_SECRET ?? "dev-secret";
  const code = process.env.STAFF_CODE ?? "";
  return crypto.createHmac("sha256", secret).update(code).digest("hex");
}

export function tokenMatchesStaffCode(code: string): boolean {
  const provided = crypto
    .createHmac("sha256", process.env.SESSION_SECRET ?? "dev-secret")
    .update(code)
    .digest();
  const expected = Buffer.from(expectedToken(), "hex");
  if (provided.length !== expected.length) return false;
  return crypto.timingSafeEqual(provided, expected);
}

export function staffCookieValue(): string {
  return expectedToken();
}

export async function isStaffAuthed(): Promise<boolean> {
  const store = await cookies();
  const value = store.get(STAFF_COOKIE)?.value;
  if (!value) return false;
  const expected = expectedToken();
  const a = Buffer.from(value);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
