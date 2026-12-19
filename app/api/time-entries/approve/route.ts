import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";
const schema = z.object({ entryId: z.string().regex(/^[a-f\d]{24}$/i), decision: z.enum(["approved", "rejected"]) });

export async function PATCH(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (user.role !== "employer") return NextResponse.json({ error: "Only employers can review time." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid review." }, { status: 400 });
  const db = (await getMongoClient()).db("worklin");
  const result = await db.collection("timeEntries").updateOne(
    { _id: new ObjectId(parsed.data.entryId), employerId: user.id, endedAt: { $exists: true }, status: "pending" },
    { $set: { status: parsed.data.decision, reviewedAt: new Date(), reviewedBy: user.id } }
  );
  if (!result.matchedCount) return NextResponse.json({ error: "Time entry not found or already reviewed." }, { status: 404 });
  const entry = await db.collection("timeEntries").findOne({ _id: new ObjectId(parsed.data.entryId) });
  if (entry) await db.collection("notifications").insertOne({ userId: entry.workerId, type: "timesheet", title: "Timesheet reviewed", body: "Your hours for " + entry.jobTitle + " were " + parsed.data.decision + ".", read: false, createdAt: new Date() });
  return NextResponse.json({ success: true });
}
