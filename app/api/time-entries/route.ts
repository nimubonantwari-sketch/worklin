import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";
const startSchema = z.object({ jobId: z.string().regex(/^[a-f\d]{24}$/i) });
const endSchema = z.object({ entryId: z.string().regex(/^[a-f\d]{24}$/i) });

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const db = (await getMongoClient()).db("worklin");
  const query = user.role === "worker" ? { workerId: user.id } : { employerId: user.id };
  const entries = await db.collection("timeEntries").find(query).sort({ startedAt: -1 }).limit(100).toArray();
  return NextResponse.json({ entries: entries.map(e => ({ id: e._id.toString(), jobTitle: e.jobTitle, workerName: e.workerName, startedAt: e.startedAt, endedAt: e.endedAt ?? null, minutes: e.minutes ?? null, status: e.status, payRate: e.payRate ?? null, payPeriod: e.payPeriod ?? null, earnings: e.status === "approved" && e.payPeriod === "hour" && e.minutes ? Math.round((e.minutes / 60) * e.payRate) : null })) });
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (user.role !== "worker") return NextResponse.json({ error: "Only workers can record time." }, { status: 403 });
  const parsed = startSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid job." }, { status: 400 });
  try {
    const db = (await getMongoClient()).db("worklin");
    const job = await db.collection("jobs").findOne({ _id: new ObjectId(parsed.data.jobId), status: "open" });
    if (!job) return NextResponse.json({ error: "Job not found or closed." }, { status: 404 });
    const accepted = await db.collection("applications").findOne({ jobId: parsed.data.jobId, workerId: user.id, status: "accepted" });
    if (!accepted) return NextResponse.json({ error: "Your application must be accepted before recording work." }, { status: 403 });
    const active = await db.collection("timeEntries").findOne({ workerId: user.id, endedAt: { $exists: false } });
    if (active) return NextResponse.json({ error: "End your active work session first." }, { status: 409 });
    const now = new Date();
    const result = await db.collection("timeEntries").insertOne({ jobId: parsed.data.jobId, jobTitle: job.title, employerId: job.employerId, workerId: user.id, workerName: user.fullName, payRate: job.payRate, payPeriod: job.payPeriod, startedAt: now, status: "pending", createdAt: now });
    return NextResponse.json({ entryId: result.insertedId.toString(), startedAt: now }, { status: 201 });
  } catch { return NextResponse.json({ error: "Could not start work." }, { status: 500 }); }
}

export async function PATCH(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const parsed = endSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid time entry." }, { status: 400 });
  try {
    const db = (await getMongoClient()).db("worklin");
    const entry = await db.collection("timeEntries").findOne({ _id: new ObjectId(parsed.data.entryId), workerId: user.id, endedAt: { $exists: false } });
    if (!entry) return NextResponse.json({ error: "Active work session not found." }, { status: 404 });
    const endedAt = new Date();
    const minutes = Math.max(1, Math.round((endedAt.getTime() - new Date(entry.startedAt).getTime()) / 60000));
    await db.collection("timeEntries").updateOne({ _id: entry._id }, { $set: { endedAt, minutes, status: "pending" } });
    return NextResponse.json({ success: true, minutes });
  } catch { return NextResponse.json({ error: "Could not end work." }, { status: 500 }); }
}
