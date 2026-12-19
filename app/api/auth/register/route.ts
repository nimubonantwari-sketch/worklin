import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { hash } from "bcryptjs";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { createSessionToken, sessionCookieName, type UserRole } from "@/lib/auth";

export const runtime = "nodejs";

const schema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  password: z.string().min(8).max(100),
  role: z.enum(["worker", "employer"]),
});

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Check the information you entered." }, { status: 400 });
    }

    const { fullName, email, password, role } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const client = await getMongoClient();
    const users = client.db("worklin").collection("users");
    await users.createIndex({ email: 1 }, { unique: true });

    const existing = await users.findOne({ email: normalizedEmail }, { projection: { _id: 1 } });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hash(password, 12);
    const now = new Date();
    const result = await users.insertOne({
      fullName,
      email: normalizedEmail,
      passwordHash,
      role: role as UserRole,
      verified: false,
      createdAt: now,
      updatedAt: now,
    });

    const token = await createSessionToken(result.insertedId.toString(), role);
    const response = NextResponse.json({
      user: { id: result.insertedId.toString(), fullName, email: normalizedEmail, role },
    }, { status: 201 });
    response.cookies.set(sessionCookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    return NextResponse.json({ error: "Registration could not be completed. Please try again." }, { status: 500 });
  }
}
