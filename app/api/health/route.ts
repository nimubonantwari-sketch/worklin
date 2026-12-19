import { NextResponse } from "next/server";
import { getMongoClient } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET() {
  try {
    const client = await getMongoClient();
    await client.db("worklin").command({ ping: 1 });
    return NextResponse.json({ status: "ok", database: "connected", app: "WORKLIN" });
  } catch {
    return NextResponse.json(
      { status: "error", database: "unavailable", message: "Check the server database configuration." },
      { status: 503 }
    );
  }
}