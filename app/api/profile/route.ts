import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/session";
import { ObjectId } from "mongodb";

export const runtime = "nodejs";

const profileSchema = z.object({
  phone: z.string().trim().min(7).max(30),
  country: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(160),
  gender: z.string().trim().max(40).optional().default(""),
  age: z.number().int().min(16).max(100).optional(),
  education: z.string().trim().max(500).optional().default(""),
  skills: z.array(z.string().trim().min(1).max(80)).max(30).default([]),
  qualifications: z.string().trim().max(1000).optional().default(""),
  preferredJobTypes: z.array(z.string().trim().min(1).max(60)).max(10).default([]),
  experience: z.string().trim().max(2000).optional().default(""),
  availability: z.string().trim().max(120).optional().default(""),
  accommodation: z.enum(["own", "rent", "none", "not-applicable"]).optional().default("not-applicable"),
  paymentMethod: z.enum(["mobile-money", "bank-transfer", "cash", "not-set"]).optional().default("not-set"),
  payoutPhone: z.string().trim().max(40).optional().default(""),
  organizationName: z.string().trim().max(160).optional().default(""),
  organizationType: z.string().trim().max(100).optional().default(""),
  website: z.string().trim().max(200).optional().default(""),
  registrationNumber: z.string().trim().max(100).optional().default(""),
});

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const client = await getMongoClient();
  const profile = await client.db("worklin").collection("profiles").findOne({ userId: user.id });
  return NextResponse.json({ profile: profile ?? null });
}

export async function PUT(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please check the profile fields." }, { status: 400 });
  try {
    const client = await getMongoClient();
    const now = new Date();
    await client.db("worklin").collection("profiles").updateOne(
      { userId: user.id },
      { $set: { ...parsed.data, userId: user.id, role: user.role, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true }
    );
    await client.db("worklin").collection("users").updateOne(
      { _id: new ObjectId(user.id) },
      { $set: { profileComplete: true, updatedAt: now } }
    );
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not save profile." }, { status: 500 });
  }
}
