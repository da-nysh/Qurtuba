import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "qurtuba_session";
const SESSION_DURATION_SECONDS = 12 * 60 * 60;

function getAuthConfig() {
  const password = process.env.SITE_PASSWORD;
  const sessionSecret = process.env.SITE_SESSION_SECRET;
  const username = String(process.env.SITE_USERNAME || "Admin").trim() || "Admin";
  if (!password || !sessionSecret || Buffer.byteLength(sessionSecret) < 32) {
    throw new Error("Set SITE_PASSWORD and a SITE_SESSION_SECRET of at least 32 bytes.");
  }
  return { username, password, sessionSecret };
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

export function verifySiteCredentials(candidateUsername, candidatePassword) {
  const { username, password } = getAuthConfig();
  if (typeof candidateUsername !== "string" || typeof candidatePassword !== "string") return false;
  const candidateUsernameHash = createHash("sha256").update(candidateUsername.trim().toLowerCase()).digest();
  const usernameHash = createHash("sha256").update(username.toLowerCase()).digest();
  if (!timingSafeEqual(candidateUsernameHash, usernameHash)) return false;
  const candidatePasswordHash = createHash("sha256").update(candidatePassword).digest();
  const passwordHash = createHash("sha256").update(password).digest();
  return timingSafeEqual(candidatePasswordHash, passwordHash);
}

export function createSessionCookie(username) {
  const { username: configuredUsername, sessionSecret } = getAuthConfig();
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const payload = Buffer.from(JSON.stringify({
    expiresAt,
    username: username || configuredUsername,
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
  return Boolean(getSession(request));
}

export function getSession(request) {
  const { sessionSecret } = getAuthConfig();
  const token = getCookie(request, COOKIE_NAME);
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;

  const payload = token.slice(0, separator);
  const suppliedSignature = token.slice(separator + 1);
  const expectedSignature = sign(payload, sessionSecret);
  const suppliedBuffer = Buffer.from(suppliedSignature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (suppliedBuffer.length !== expectedBuffer.length || !timingSafeEqual(suppliedBuffer, expectedBuffer)) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!Number.isInteger(session.expiresAt) || session.expiresAt <= Math.floor(Date.now() / 1000)) return null;
    return {
      username: typeof session.username === "string" && session.username.trim() ? session.username : getAuthConfig().username,
    };
  } catch {
    return null;
  }
}
