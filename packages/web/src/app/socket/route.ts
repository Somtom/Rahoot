import { NextRequest, NextResponse } from "next/server"

export function GET(request: NextRequest) {
  // Derive socket URL from request host - works on any network
  const host = request.headers.get("host") || "localhost:3000"
  const hostname = host.split(":")[0]

  return NextResponse.json({
    url: `http://${hostname}:3001`,
  })
}

export const dynamic = "force-dynamic"
