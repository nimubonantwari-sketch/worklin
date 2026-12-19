import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";
const applySchema = z.object({ jobId: z.string().regex(/^[a-f\d]{24}$/i), message: z.string().trim().max(1500).optional().default("") });

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const client = await getMongoClient();
  const query = user.role === "worker" ? { workerId: user.id } : { employerId: user.id };
  const rows = await client.db("worklin").collection("applications").find(query).sort({ createdAt: -1 }).limit(100).toArray();
  return NextResponse.json({ applications: rows.map(row => ({ id: row._id.toString(), jobId: row.jobId, jobTitle: row.jobTitle, workerName: row.workerName, status: row.status, message: row.message, createdAt: row.createdAt })) });
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (user.role !== "worker") return NextResponse.json({ error: "Only workers can apply." }, { status: 403 });
  const parsed = applySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid application." }, { status: 400 });
  try {
    const client = await getMongoClient();
    const db = client.db("worklin");
    const job = await db.collection("jobs").findOne({ _id: new ObjectId(parsed.data.jobId), status: "open" });
    if (!job) return NextResponse.json({ error: "This job is no longer available." }, { status: 404 });
    const existing = await db.collection("applications").findOne({ jobId: parsed.data.jobId, workerId: user.id });
    if (existing) return NextResponse.json({ error: "You have already applied for this job." }, { status: 409 });
    const now = new Date();
    const result = await db.collection("applications").insertOne({
      jobId: parsed.data.jobId, jobTitle: job.title, employerId: job.employerId,
      workerId: user.id, workerName: user.fullName, message: parsed.data.message,
      status: "pending", createdAt: now, updatedAt: now,
    });
    await db.collection("notifications").insertOne({ userId: job.employerId, type: "application", title: "New job application", body: user.fullName + " applied for " + job.title + ".", read: false, createdAt: now });
    return NextResponse.json({ applicationId: result.insertedId.toString() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit application." }, { status: 500 });
  }
}
