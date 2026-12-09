/* The one page of the tool. The server decides here whether Ask gets live replies (a key is set)
   and whether the page is being shown on the projector (?present). */
import Practice from "@/components/Practice";
import { aiMode } from "@/lib/claude";

export const dynamic = "force-dynamic"; // read the environment on each request, not when the app is built

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return <Practice live={aiMode() !== "off"} present={"present" in params} />;
}
