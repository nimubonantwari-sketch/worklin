import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { compare } from "bcryptjs";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { createSessionToken, sessionCookieName, type UserRole } from "@/lib/auth";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().trim().email().max(200),
  password: z.string().min(1).max(100),
});

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }

    const client = await getMongoClient();
    const user = await client.db("worklin").collection("users").findOne({
      email: parsed.data.email.toLowerCase(),
    });
    if (!user || user.suspended === true || typeof user.passwordHash !== "string" || !(await compare(parsed.data.password, user.passwordHash))) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    const role = user.role as UserRole;
    if (role !== "worker" && role !== "employer" && role !== "admin") {
      return NextResponse.json({ error: "This account role is not supported." }, { status: 403 });
    }

    const token = await createSessionToken(user._id.toString(), role);
    const response = NextResponse.json({
      user: { id: user._id.toString(), fullName: user.fullName, email: user.email, role },
    });
    response.cookies.set(sessionCookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Sign in is temporarily unavailable." }, { status: 500 });
  }
}
