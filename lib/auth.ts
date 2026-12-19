import { SignJWT, jwtVerify } from "jose";

export type UserRole = "worker" | "employer" | "admin";

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be configured with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(userId: string, role: UserRole) {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, secretKey());
  if (!payload.sub || (payload.role !== "worker" && payload.role !== "employer" && payload.role !== "admin")) {
    throw new Error("Invalid session.");
  }
  return { userId: payload.sub, role: payload.role as UserRole };
}

export const sessionCookieName = "worklin_session";
