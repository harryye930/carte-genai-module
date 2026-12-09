/* POST /api/auth/acs  (form: SAMLResponse, RelayState)
   Where Weblogin sends the student back. Checks Weblogin's answer, signs the student in, and returns them
   to the page they were on. A failed sign-in is logged without the answer, which names the student. */
import { NextResponse, type NextRequest } from "next/server";
import { publicBase, RequestCookie, REQUEST_COOKIE, samlFor, utoridFrom } from "@/lib/saml";
import { newSession, notSetUp, safePath, SESSION_COOKIE, ssoEnabled, ssoProblems } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function failed(reason: string): Response {
  console.error("UTORid sign-in failed: " + reason);
  const page = "<!doctype html><meta charset=utf-8><title>Sign-in did not work</title>"
    + "<body style=\"font: 20px/1.5 Calibri, system-ui, sans-serif; max-width: 640px; margin: 80px auto; padding: 0 24px\">"
    + "<h1>Sign-in did not work</h1><p>The practice tool could not confirm your UTORid sign-in. It may have taken too long, or been opened in another tab.</p>"
    + "<p><a href=\"/api/auth/login\">Try again</a></p></body>";
  return new Response(page, { status: 401, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!ssoEnabled()) return NextResponse.redirect(new URL("/", request.url), 303);
  const problems = ssoProblems();
  if (problems.length) return notSetUp(problems);

  let form: FormData;
  try { form = await request.formData(); } catch { return failed("the request was not a form"); }
  const samlResponse = form.get("SAMLResponse");
  if (typeof samlResponse !== "string" || !samlResponse) return failed("no SAMLResponse in the form");

  const requests = new RequestCookie(request.cookies.get(REQUEST_COOKIE)?.value);
  let utorid: string;
  try {
    const { profile } = await samlFor(request, requests).validatePostResponseAsync({ SAMLResponse: samlResponse });
    utorid = utoridFrom(profile);
  } catch (error) {
    return failed(error instanceof Error ? error.message : "unknown error");
  }

  const back = safePath(form.get("RelayState"));
  const response = NextResponse.redirect(new URL(back, publicBase(request)), 303);
  const secure = new URL(request.url).protocol === "https:" || process.env.NODE_ENV === "production";
  const session = newSession(utorid);
  response.cookies.set(SESSION_COOKIE, session.value, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: session.maxAge });
  const pending = requests.value();
  if (pending) {
    response.cookies.set(REQUEST_COOKIE, pending, { httpOnly: true, secure, sameSite: secure ? "none" : "lax", path: "/api/auth/acs", maxAge: RequestCookie.maxAge });
  } else {
    response.cookies.set(REQUEST_COOKIE, "", { httpOnly: true, secure, sameSite: secure ? "none" : "lax", path: "/api/auth/acs", maxAge: 0 });
  }
  return response;
}
