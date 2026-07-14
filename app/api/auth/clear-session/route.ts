import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

/**
 * A session cookie can carry a valid signature for a user that no longer
 * exists (deleted account, or the app pointed at a different database since
 * the cookie was issued). Server Components can only read cookies, not
 * clear them, so pages redirect here instead of straight to /login when
 * that happens — this Route Handler clears the stale cookie before
 * redirecting, so proxy.ts (which only checks the signature) stops treating
 * the visitor as logged in and the /login <-> /feed redirect loop can't happen.
 */
export async function GET(request: Request) {
  await clearSessionCookie();
  return NextResponse.redirect(new URL("/login", request.url));
}
