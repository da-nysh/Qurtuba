import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "qurtuba_session";
const SESSION_DURATION_SECONDS = 12 * 60 * 60;

function getAuthConfig() {
  const password = process.env.SITE_PASSWORD;
  const sessionSecret = process.env.SITE_SESSION_SECRET;
  if (!password || !sessionSecret || Buffer.byteLength(sessionSecret) < 32) {
    throw new Error("Set SITE_PASSWORD and a SITE_SESSION_SECRET of at least 32 bytes.");
  }
  return { password, sessionSecret };
}

function sign(payload, secret) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function getCookie(request, name) {
  const cookies = request.headers.cookie || "";
  const cookie = cookies.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return cookie ? cookie.slice(name.length + 1) : "";
}

export function verifySitePassword(candidate) {
  const { password } = getAuthConfig();
  if (typeof candidate !== "string") return false;
  const candidateHash = createHash("sha256").update(candidate).digest();
  const passwordHash = createHash("sha256").update(password).digest();
  return timingSafeEqual(candidateHash, passwordHash);
}

export function createSessionCookie() {
  const { sessionSecret } = getAuthConfig();
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const payload = Buffer.from(JSON.stringify({
    expiresAt,
    nonce: randomBytes(16).toString("base64url"),
  })).toString("base64url");
  const token = `${payload}.${sign(payload, sessionSecret)}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_DURATION_SECONDS}${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`;
}

export function hasValidSession(request) {
  const { sessionSecret } = getAuthConfig();
  const token = getCookie(request, COOKIE_NAME);
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return false;

  const payload = token.slice(0, separator);
  const suppliedSignature = token.slice(separator + 1);
  const expectedSignature = sign(payload, sessionSecret);
  const suppliedBuffer = Buffer.from(suppliedSignature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (suppliedBuffer.length !== expectedBuffer.length || !timingSafeEqual(suppliedBuffer, expectedBuffer)) return false;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return Number.isInteger(session.expiresAt) && session.expiresAt > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}
