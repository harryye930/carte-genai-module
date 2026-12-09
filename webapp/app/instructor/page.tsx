/* The instructor dashboard: /instructor. Behind INSTRUCTOR_PASSWORD, and behind UTORid sign-in too
   when that is on. */
import { cookies } from "next/headers";
import Instructor from "@/components/Instructor";
import { dashboardProblem, INSTRUCTOR_COOKIE, isInstructor } from "@/lib/instructor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Instructor dashboard: Ask, Review, Own" };

export default async function InstructorPage() {
  const problem = dashboardProblem();
  if (problem) {
    return (
      <main className="dash">
        <h1>Instructor dashboard</h1>
        <p className="lead">{problem}</p>
      </main>
    );
  }
  return <Instructor signedIn={isInstructor((await cookies()).get(INSTRUCTOR_COOKIE)?.value)} />;
}
