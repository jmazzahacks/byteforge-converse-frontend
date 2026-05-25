import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "byteforge-converse-frontend",
    ts: Math.floor(Date.now() / 1000),
  });
}
