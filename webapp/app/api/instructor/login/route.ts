/* POST /api/instructor/login  { password }
   Signs the instructor in to the dashboard. A wrong password waits a second before answering, to slow guessing. */
import { NextResponse } from "next/server";
import { dashboardProblem, INSTRUCTOR_COOKIE, INSTRUCTOR_SECONDS, instructorCookie, passwordMatches } from "@/lib/instructor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (dashboardProblem()) return Response.json({ error: "dashboard_off" }, { status: 404 });
  let password: unknown;
  try { password = ((await request.json()) as { password?: unknown }).password; } catch { password = undefined; }
  if (!passwordMatches(password)) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return Response.json({ error: "wrong_password" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  const secure = new URL(request.url).protocol === "https:" || process.env.NODE_ENV === "production";
  // Strict: the cookie is never sent with a request that starts on another site.
  response.cookies.set(INSTRUCTOR_COOKIE, instructorCookie(), { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: INSTRUCTOR_SECONDS });
  return response;
}
