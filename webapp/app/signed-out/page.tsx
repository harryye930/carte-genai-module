/* After Sign out, when no Weblogin sign-out address is set. */
export const metadata = { title: "Signed out: Ask, Review, Own" };

export default function SignedOut() {
  return (
    <main style={{ maxWidth: 640, margin: "80px auto", padding: "0 24px" }}>
      <h1>You have signed out</h1>
      <p className="lead">You are signed out of the practice tool. Your UTORid stays signed in until you close the browser, so on a shared laptop, quit the browser completely before you leave it.</p>
      <p><a href="/api/auth/login">Sign in again</a></p>
    </main>
  );
}
