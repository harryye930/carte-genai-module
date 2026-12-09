/* The one page of the tool. The server decides here whether Ask gets live replies (a key is set),
   whether the page is being shown on the projector (?present), who is signed in, if sign-in is on, and
   which steps are open, if the instructor dashboard is on. */
import { cookies } from "next/headers";
import Practice from "@/components/Practice";
import { aiMode } from "@/lib/claude";
import { ALL_STEPS, classroomOn, currentClass } from "@/lib/classroom";
import { readSession, SESSION_COOKIE, ssoEnabled } from "@/lib/session";

/* With the dashboard on, the class and its open steps. If the store cannot be reached, every step is
   open, so the class can go on; the page keeps asking and locks steps again once it hears back. */
async function classroom(): Promise<{ id: string; open: typeof ALL_STEPS } | null> {
  if (!classroomOn()) return null;
  try {
    const current = await currentClass();
    return { id: current.id, open: current.open };
  } catch (error) {
    console.error("Could not read the class:", error instanceof Error ? error.message : typeof error);
    return { id: "unavailable", open: ALL_STEPS };
  }
}

export const dynamic = "force-dynamic"; // read the environment on each request, not when the app is built

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const user = ssoEnabled() ? readSession((await cookies()).get(SESSION_COOKIE)?.value) : null;
  return <Practice live={aiMode() !== "off"} present={"present" in params} user={user} classroom={await classroom()} />;
}
