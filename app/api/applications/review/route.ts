import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";
const schema = z.object({ applicationId: z.string().regex(/^[a-f0-9]{24}$/i), status: z.enum(["accepted", "rejected"]) });
export async function PATCH(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (user.role !== "employer") return NextResponse.json({ error: "Only employers can review applications." }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid application review." }, { status: 400 });
  const db = (await getMongoClient()).db("worklin");
  const result = await db.collection("applications").updateOne(
    { _id: new ObjectId(parsed.data.applicationId), employerId: user.id, status: "pending" },
    { $set: { status: parsed.data.status, updatedAt: new Date(), reviewedBy: user.id } }
  );
  if (!result.matchedCount) return NextResponse.json({ error: "Application not found or already reviewed." }, { status: 404 });
  const application = await db.collection("applications").findOne({ _id: new ObjectId(parsed.data.applicationId) });
  if (application) await db.collection("notifications").insertOne({ userId: application.workerId, type: "application", title: "Application status updated", body: "Your application for " + application.jobTitle + " was " + parsed.data.status + ".", read: false, createdAt: new Date() });
  return NextResponse.json({ success: true });
}
