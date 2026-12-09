/* The one page of the tool. The server decides here whether Ask gets live replies (a key is set),
   whether the page is being shown on the projector (?present), and who is signed in, if sign-in is on. */
import { cookies } from "next/headers";
import Practice from "@/components/Practice";
import { aiMode } from "@/lib/claude";
import { readSession, SESSION_COOKIE, ssoEnabled } from "@/lib/session";

export const dynamic = "force-dynamic"; // read the environment on each request, not when the app is built

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const user = ssoEnabled() ? readSession((await cookies()).get(SESSION_COOKIE)?.value) : null;
  return <Practice live={aiMode() !== "off"} present={"present" in params} user={user} />;
}
