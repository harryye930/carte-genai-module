/* GET /api/auth/login?return=/path
   Sends the student to Weblogin to sign in with their UTORid, and back to /path afterwards. */
import { NextResponse, type NextRequest } from "next/server";
import { RequestCookie, REQUEST_COOKIE, samlFor } from "@/lib/saml";
import { notSetUp, safePath, ssoEnabled, ssoProblems } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!ssoEnabled()) return NextResponse.redirect(new URL("/", request.url));
  const problems = ssoProblems();
  if (problems.length) return notSetUp(problems);

  const requests = new RequestCookie(request.cookies.get(REQUEST_COOKIE)?.value);
  const back = safePath(request.nextUrl.searchParams.get("return"));
  const url = await samlFor(request, requests).getAuthorizeUrlAsync(back, undefined, {});

  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "no-store");
  // Weblogin sends the student back with a cross-site POST, which only carries a SameSite=None cookie.
  // Browsers accept SameSite=None only with Secure; on http://localhost the two sites count as one, so Lax works.
  const secure = new URL(request.url).protocol === "https:" || process.env.NODE_ENV === "production";
  response.cookies.set(REQUEST_COOKIE, requests.value() || "", {
    httpOnly: true, secure, sameSite: secure ? "none" : "lax", path: "/api/auth/acs", maxAge: RequestCookie.maxAge,
  });
  return response;
}
