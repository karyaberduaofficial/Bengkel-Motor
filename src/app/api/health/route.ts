import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    service: "MOTOCRAFT Workshop Ecosystem PWA",
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}
