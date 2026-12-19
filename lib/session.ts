import { ObjectId } from "mongodb";
import type { NextRequest } from "next/server";
import { getMongoClient } from "@/lib/mongodb";
import { sessionCookieName, verifySessionToken } from "@/lib/auth";

export async function getSessionUser(request: NextRequest) {
  const token = request.cookies.get(sessionCookieName)?.value;
  if (!token) return null;
  try {
    const session = await verifySessionToken(token);
    const client = await getMongoClient();
    const user = await client.db("worklin").collection("users").findOne(
      { _id: new ObjectId(session.userId) },
      { projection: { fullName: 1, email: 1, role: 1, verified: 1, suspended: 1 } }
    );
    if (!user || user.role !== session.role || user.suspended === true) return null;
    return { id: user._id.toString(), fullName: user.fullName as string, role: session.role, verified: Boolean(user.verified) };
  } catch {
    return null;
  }
}
