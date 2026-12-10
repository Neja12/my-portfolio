import crypto from "node:crypto";
import dotenv from "dotenv";

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const FALLBACK_SECRET = crypto.randomBytes(32).toString("hex");

function reloadEnv() {
  dotenv.config({ override: true, quiet: true });
}

function getSecret() {
  return (process.env.ADMIN_TOKEN_SECRET || "").trim() || FALLBACK_SECRET;
}

export function getAdminPassword() {
  reloadEnv();
  return (process.env.ADMIN_PASSWORD || "").trim() || "neja-admin-2026";
}

export function isUsingDefaultPassword() {
  return !(process.env.ADMIN_PASSWORD || "").trim();
}

export function signToken() {
  const payload = {
    role: "admin",
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  return `${encoded}.${signature}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encoded, signature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (sigBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    return payload.role === "admin" && Number(payload.exp) > Date.now();
  } catch {
    return false;
  }
}

export function verifyPassword(candidate) {
  if (typeof candidate !== "string") return false;
  const normalized = candidate.trim();
  const expected = getAdminPassword();
  const candidateBuf = Buffer.from(normalized);
  const expectedBuf = Buffer.from(expected);
  if (candidateBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, expectedBuf);
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  if (!verifyToken(token)) {
    return res.status(401).json({ error: "Unauthorized. Please log in." });
  }

  return next();
}
