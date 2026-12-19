import { NextRequest, NextResponse } from "next/server";
import {hasSameOrigin} from "@/lib/origin";
import { z } from "zod";
import { getMongoClient } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/session";

export const runtime = "nodejs";

const jobSchema = z.object({
  title: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(20).max(5000),
  location: z.string().trim().min(2).max(120),
  jobType: z.enum(["Temporary", "Part-time", "Full-time", "Casual", "Skilled", "Unskilled", "Online"]),
  payRate: z.number().positive().max(100000000),
  payPeriod: z.enum(["hour", "day", "month", "project"]),
  openings: z.number().int().min(1).max(10000),
  startDate: z.string().optional(),
  requirements: z.string().trim().max(2000).optional().default(""),
  workingDays: z.string().trim().max(120).optional().default(""),
  hoursPerDay: z.number().min(0.5).max(24).optional(),
  duration: z.string().trim().max(120).optional().default(""),
});

export async function GET() {
  try {
    const client = await getMongoClient();
    const jobs = await client.db("worklin").collection("jobs")
      .find({ status: "open" })
      .sort({ featured: -1, createdAt: -1 })
      .limit(100)
      .toArray();
    return NextResponse.json({ jobs: jobs.map(job => ({
      id: job._id.toString(),
      title: job.title,
      category: job.category,
      description: job.description,
      location: job.location,
      jobType: job.jobType,
      payRate: job.payRate,
      payPeriod: job.payPeriod,
      openings: job.openings,
      startDate: job.startDate ?? null,
      featured: Boolean(job.featured),
      requirements: job.requirements ?? "", workingDays: job.workingDays ?? "", hoursPerDay: job.hoursPerDay ?? null, duration: job.duration ?? "",
      employerName: job.employerName,
      createdAt: job.createdAt,
    })) });
  } catch {
    return NextResponse.json({ error: "Jobs are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  if (user.role !== "employer") return NextResponse.json({ error: "Only employer accounts can post jobs." }, { status: 403 });

  const parsed = jobSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the job details and try again." }, { status: 400 });

  try {
    const client = await getMongoClient();
    const now = new Date();
    const result = await client.db("worklin").collection("jobs").insertOne({
      ...parsed.data,
      employerId: user.id,
      employerName: user.fullName,
      status: "open",
      featured: false,
      createdAt: now,
      updatedAt: now,
    });
    return NextResponse.json({ jobId: result.insertedId.toString() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "The job could not be published." }, { status: 500 });
  }
}
