/* Server only. The SAML exchange with U of T's Weblogin (a Shibboleth identity provider).

   A student who is not signed in is sent to Weblogin with a sign-in request. Weblogin sends them back to
   /api/auth/acs with a signed answer that names them. That answer is checked here: it must be signed with
   Weblogin's certificate, be meant for this app, be recent, and answer a request this same browser made.

   The request ids are kept in a signed cookie rather than in the server's memory, so the check holds on
   serverless hosting, where the request and the answer may reach different machines. Accepting an answer
   removes its request id from the cookie, so the browser cannot use it twice; an answer posted from any
   other browser is refused, and every answer expires a few minutes after Weblogin issues it. */
import { SAML, ValidateInResponseTo, type CacheItem, type CacheProvider, type Profile } from "@node-saml/node-saml";
import { seal, unseal } from "./session";

export const REQUEST_COOKIE = "aro_saml_requests";
const REQUEST_SECONDS = 10 * 60; // time a student has to sign in at Weblogin
const MAX_PENDING = 5; // sign-ins started in other tabs that are still allowed to finish

/* eduPersonPrincipalName. At U of T it is expected to be the UTORid followed by @utoronto.ca. */
const EPPN = "urn:oid:1.3.6.1.4.1.5923.1.1.1.6";

/* A certificate or key from an environment variable. Hosting dashboards often turn new lines into "\n". */
function pem(value: string | undefined): string | undefined {
  return value ? value.replace(/\\n/g, "\n").trim() : undefined;
}

/* The app's public address. Set SSO_PUBLIC_URL in production so the address Weblogin has registered
   never depends on how a request arrived. */
export function publicBase(request: Request): URL {
  return new URL(process.env.SSO_PUBLIC_URL || new URL(request.url).origin);
}

/* The request ids of sign-ins this browser has started and not finished, with when each started. */
export class RequestCookie implements CacheProvider {
  private pending: Record<string, number>;

  constructor(value?: string) {
    const now = Date.now();
    const saved = unseal<Record<string, number>>(value) || {};
    this.pending = Object.fromEntries(Object.entries(saved).filter(([, at]) => typeof at === "number" && now - at < REQUEST_SECONDS * 1000));
  }

  async saveAsync(key: string, value: string): Promise<CacheItem | null> {
    if (key in this.pending) return null;
    const recent = Object.entries(this.pending).sort((x, y) => y[1] - x[1]).slice(0, MAX_PENDING - 1);
    this.pending = { ...Object.fromEntries(recent), [key]: Date.now() };
    return { value, createdAt: this.pending[key] };
  }

  async getAsync(key: string): Promise<string | null> {
    return key in this.pending ? new Date(this.pending[key]).toISOString() : null;
  }

  async removeAsync(key: string | null): Promise<string | null> {
    if (!key || !(key in this.pending)) return null;
    const value = new Date(this.pending[key]).toISOString();
    delete this.pending[key];
    return value;
  }

  async consumeAsync(key: string): Promise<string | null> {
    return this.removeAsync(key);
  }

  /* The cookie to send back, or null when nothing is pending and it should be removed. */
  value(): string | null {
    return Object.keys(this.pending).length ? seal(this.pending) : null;
  }

  static readonly maxAge = REQUEST_SECONDS;
}

function spEntityId(base: URL): string {
  return process.env.SSO_SP_ENTITY_ID || new URL("/api/auth/metadata", base).href;
}

export function samlFor(request: Request, requests: RequestCookie): SAML {
  const base = publicBase(request);
  return new SAML({
    entryPoint: process.env.SSO_IDP_SSO_URL,
    idpIssuer: process.env.SSO_IDP_ENTITY_ID || undefined,
    // The metadata page works before Weblogin's certificate is known, so the app can be registered first.
    idpCert: pem(process.env.SSO_IDP_CERT) || "not-set",
    issuer: spEntityId(base),
    audience: spEntityId(base),
    callbackUrl: new URL("/api/auth/acs", base).href,
    // This app's key, if Weblogin encrypts what it sends (Shibboleth does by default when the app's
    // metadata includes a certificate).
    decryptionPvk: pem(process.env.SSO_SP_KEY),
    // Ask for no particular name format or sign-in method: Weblogin decides, including any second factor.
    identifierFormat: null,
    disableRequestedAuthnContext: true,
    forceAuthn: process.env.SSO_FORCE_AUTHN === "1",
    // Shibboleth signs the whole response by default; a separately signed assertion is accepted too.
    wantAuthnResponseSigned: process.env.SSO_WANT_RESPONSE_SIGNED !== "0",
    wantAssertionsSigned: process.env.SSO_WANT_ASSERTIONS_SIGNED === "1",
    validateInResponseTo: ValidateInResponseTo.always,
    requestIdExpirationPeriodMs: REQUEST_SECONDS * 1000,
    rejectReplayedAssertions: false, // every answer must match a request id, and each id is used once
    acceptedClockSkewMs: 60 * 1000,
    cacheProvider: requests,
  });
}

/* The metadata U of T needs to register the app: its address, where answers go, and its certificate. */
export function metadataFor(request: Request): string {
  return samlFor(request, new RequestCookie()).generateServiceProviderMetadata(pem(process.env.SSO_SP_CERT) || null, null);
}

/* The UTORid in Weblogin's answer, lower case, or an error saying what was missing. */
export function utoridFrom(profile: Profile | null): string {
  if (!profile) throw new Error("no profile in the answer");
  const name = process.env.SSO_ID_ATTRIBUTE || EPPN;
  const attributes = (profile.attributes || {}) as Record<string, unknown>;
  let value: unknown = name === "nameID" ? profile.nameID : attributes[name] ?? (profile as Record<string, unknown>)[name];
  if (Array.isArray(value)) value = value[0];
  if (typeof value !== "string" || !value.trim()) throw new Error("the answer has no " + name + " attribute");
  const utorid = value.trim().split("@")[0].toLowerCase();
  if (!/^[a-z0-9._-]{1,64}$/.test(utorid)) throw new Error("the " + name + " attribute is not a UTORid");
  return utorid;
}
