import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET() {
  try {
    const client = await clientPromise;
    await client.db("worklin").command({ ping: 1 });
    return NextResponse.json({ status: "ok", database: "connected", app: "WORKLIN" });
  } catch {
    return NextResponse.json(
      { status: "error", database: "unavailable", message: "Check the server database configuration." },
      { status: 503 }
    );
  }
}