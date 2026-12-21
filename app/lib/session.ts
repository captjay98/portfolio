// Signed session tokens + PBKDF2 password hashing for the admin area.
// Web Crypto only, so it runs in Cloudflare Workers and the browser.
//
// Session cookie format: base64url(JSON user) + "." + base64url(HMAC-SHA256(payload, secret)).
// Unsigned or forged cookies fail verification. Password hashes are stored as
// "pbkdf2$<iterations>$<salt_b64url>$<hash_b64url>"; legacy plaintext values are
// accepted once by the caller and upgraded.

const PBKDF2_ITERATIONS = 100_000;

const toB64Url = (buf: ArrayBuffer | Uint8Array): string => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromB64Url = (s: string): Uint8Array => {
  const pad = s.length % 4 ? "=".repeat(4 - (s.length % 4)) : "";
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

const constantTimeEqual = (a: Uint8Array, b: Uint8Array): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < b.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
};

const hmacSign = async (payload: string, secret: string): Promise<ArrayBuffer> => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
};

const pbkdf2Bits = async (password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> => {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    key,
    256,
  );
  return new Uint8Array(bits);
};

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const createSessionToken = async (user: SessionUser, secret: string): Promise<string> => {
  const payload = toB64Url(new TextEncoder().encode(JSON.stringify(user)));
  const sig = await hmacSign(payload, secret);
  return `${payload}.${toB64Url(sig)}`;
};

export const verifySessionToken = async (token: string, secret: string): Promise<SessionUser | null> => {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = new Uint8Array(await hmacSign(payload, secret));
  if (!constantTimeEqual(fromB64Url(sig), expected)) return null;
  try {
    const user = JSON.parse(new TextDecoder().decode(fromB64Url(payload)));
    if (user && typeof user.email === "string" && user.email) return user as SessionUser;
    return null;
  } catch {
    return null;
  }
};

// Reads the signed admin_session cookie from a raw Cookie header.
// Returns null when the secret is missing (fail closed) or the signature is bad.
export const getSessionFromCookieHeader = async (
  cookieHeader: string,
  secret?: string,
): Promise<SessionUser | null> => {
  if (!secret) return null;
  const match = cookieHeader.match(/admin_session=([^;]+)/);
  if (!match) return null;
  try {
    return await verifySessionToken(decodeURIComponent(match[1]), secret);
  } catch {
    return null;
  }
};

export const isPbkdf2Hash = (stored: string): boolean =>
  typeof stored === "string" && stored.startsWith("pbkdf2$");

export const hashPassword = async (password: string): Promise<string> => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await pbkdf2Bits(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toB64Url(salt)}$${toB64Url(bits)}`;
};

export const verifyPassword = async (password: string, stored: string): Promise<boolean> => {
  if (!password || !stored) return false;
  if (isPbkdf2Hash(stored)) {
    const [, iterStr, saltB64, hashB64] = stored.split("$");
    try {
      const bits = await pbkdf2Bits(password, fromB64Url(saltB64), Number(iterStr));
      return constantTimeEqual(bits, fromB64Url(hashB64));
    } catch {
      return false;
    }
  }
  // Legacy plaintext credential (pre-fix rows). Caller upgrades to PBKDF2 on success.
  return password === stored;
};
