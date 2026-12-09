/* GET /api/auth/metadata
   This app's SAML metadata, to send to U of T when asking for it to be registered with Weblogin.
   It works before sign-in is switched on: set SSO_PUBLIC_URL (and SSO_SP_CERT, if Weblogin will encrypt). */
import { metadataFor } from "@/lib/saml";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return new Response(metadataFor(request), { headers: { "Content-Type": "application/samlmetadata+xml; charset=utf-8", "Cache-Control": "no-store" } });
}
