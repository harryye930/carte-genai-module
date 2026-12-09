/* Before any page or call: when UTORid sign-in is switched on, a student who is not signed in is sent to
   Weblogin, and a call from the page without a sign-in is refused. With sign-in off, nothing changes.
   The two routes that call Claude check the sign-in again themselves, so a change to the matcher below
   can never open them. */
import { NextResponse, type NextRequest } from "next/server";
import { notSetUp, readSession, SESSION_COOKIE, ssoEnabled, ssoProblems } from "@/lib/session";

export function proxy(request: NextRequest) {
  if (!ssoEnabled()) return NextResponse.next();
  const problems = ssoProblems();
  if (problems.length) return notSetUp(problems);
  if (readSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "signed_out" }, { status: 401 });
  const login = new URL("/api/auth/login", request.url);
  login.searchParams.set("return", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  // Everything but the sign-in routes, the signed-out page, and the files the browser loads.
  matcher: ["/((?!api/auth/|signed-out|_next/static|_next/image|art/|favicon.ico).*)"],
};
