import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_TTL_MS = 60_000;

function sign(payload: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set.");
  return createHmac("sha256", secret).update(payload).digest("hex");
}

/** Short-lived token gating the internal, Puppeteer-only certificate render route. */
export function createRenderToken(certificateId: string): string {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = `${certificateId}.${expiresAt}`;
  const signature = sign(payload);
  return `${expiresAt}.${signature}`;
}

export function verifyRenderToken(
  certificateId: string,
  token: string | undefined
): boolean {
  if (!token) return false;
  const [expiresAtRaw, signature] = token.split(".");
  if (!expiresAtRaw || !signature) return false;

  const expiresAt = Number(expiresAtRaw);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const expectedSignature = sign(`${certificateId}.${expiresAt}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expectedSignature);
  if (a.length !== b.length) return false;

  return timingSafeEqual(a, b);
}
