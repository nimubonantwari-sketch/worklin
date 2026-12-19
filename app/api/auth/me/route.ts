import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getMongoClient } from "@/lib/mongodb";
import { sessionCookieName, verifySessionToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(sessionCookieName)?.value;
  if (!token) return NextResponse.json({ user: null }, { status: 401 });

  try {
    const session = await verifySessionToken(token);
    const client = await getMongoClient();
    const user = await client.db("worklin").collection("users").findOne(
      { _id: new ObjectId(session.userId) },
      { projection: { fullName: 1, email: 1, role: 1, verified: 1, suspended: 1 } }
    );
    if (!user || user.suspended === true || user.role !== session.role) return NextResponse.json({ user: null }, { status: 401 });
    return NextResponse.json({
      user: { id: user._id.toString(), fullName: user.fullName, email: user.email, role: user.role, verified: user.verified },
    });
  } catch {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}
