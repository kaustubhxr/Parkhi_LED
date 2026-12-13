import { NextResponse } from "next/server";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/db/mongoose";

export async function GET() {
  const configured = isDatabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      ok: true,
      database: "unconfigured",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const conn = await connectToDatabase();
    return NextResponse.json({
      ok: true,
      database: conn?.connection.readyState === 1 ? "connected" : "connecting",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
