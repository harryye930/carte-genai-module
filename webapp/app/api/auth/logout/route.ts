/* GET /api/auth/logout
   Signs the student out of the practice tool. Weblogin keeps its own sign-in until the browser is closed,
   so the student is sent to SSO_IDP_LOGOUT_URL if it is set, and otherwise to a page that says so. */
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const response = NextResponse.redirect(process.env.SSO_IDP_LOGOUT_URL || new URL("/signed-out", request.url));
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
