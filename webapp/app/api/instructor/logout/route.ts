/* POST /api/instructor/logout
   Signs the instructor out of the dashboard on this browser. */
import { NextResponse } from "next/server";
import { INSTRUCTOR_COOKIE } from "@/lib/instructor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(INSTRUCTOR_COOKIE, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
