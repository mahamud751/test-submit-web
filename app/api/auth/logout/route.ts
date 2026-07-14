import { NextResponse } from "next/server";
import { clearSessionCookie, assertSameOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await clearSessionCookie();
  return new NextResponse(null, { status: 204 });
}
