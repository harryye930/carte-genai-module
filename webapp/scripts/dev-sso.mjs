/* For testing UTORid sign-in on your own machine, without U of T: `npm run dev:sso`.

   Starts a stand-in for Weblogin on http://localhost:8767 and the practice tool with sign-in switched on
   on http://localhost:8768. The stand-in asks for a UTORid (no password) and answers the way U of T's
   Shibboleth is expected to by default: the whole response signed, the assertion encrypted to the app's
   certificate, and the UTORid in eduPersonPrincipalName as utorid@utoronto.ca.
   Ask uses canned replies (MOCK_AI=1), so no API key is used.

   Options, as environment variables:
     MOCK_IDP_SIGN=response|assertion|both   what the stand-in signs (default response)
     MOCK_IDP_ENCRYPT=0                      send the assertion unencrypted
   Test keys and certificates are made once, with openssl, in webapp/.mock-idp/ (not committed). */
import { execFileSync, spawn } from "node:child_process";
import { createPublicKey, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";
import { SignedXml } from "xml-crypto";
import xmlenc from "xml-encryption";

const APP_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS = join(APP_DIR, ".mock-idp");
const IDP_PORT = 8767;
const APP_PORT = 8768;
const IDP = "http://localhost:" + IDP_PORT;
const APP = "http://localhost:" + APP_PORT;
const SIGN = process.env.MOCK_IDP_SIGN || "response";
const ENCRYPT = process.env.MOCK_IDP_ENCRYPT !== "0";

function keyPair(name, subject) {
  const key = join(KEYS, name + "-key.pem");
  const cert = join(KEYS, name + "-cert.pem");
  if (!existsSync(key) || !existsSync(cert)) {
    mkdirSync(KEYS, { recursive: true });
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "3650", "-subj", "/CN=" + subject, "-keyout", key, "-out", cert], { stdio: "ignore" });
  }
  return { key: readFileSync(key, "utf8"), cert: readFileSync(cert, "utf8") };
}

const idp = keyPair("idp", "Stand-in Weblogin (testing only)");
const sp = keyPair("sp", "Practice tool (testing only)");

const escape = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const id = () => "_" + randomBytes(16).toString("hex");
const at = (offsetMs = 0) => new Date(Date.now() + offsetMs).toISOString().replace(/\.\d{3}Z$/, "Z");

function sign(xml, element, issuerOf) {
  const signer = new SignedXml({
    privateKey: idp.key,
    publicCert: idp.cert,
    signatureAlgorithm: "http://www.w3.org/2001/04/xmldsig-more#rsa-sha256",
    canonicalizationAlgorithm: "http://www.w3.org/2001/10/xml-exc-c14n#",
  });
  signer.addReference({
    xpath: "//*[local-name(.)='" + element + "']",
    digestAlgorithm: "http://www.w3.org/2001/04/xmlenc#sha256",
    transforms: ["http://www.w3.org/2000/09/xmldsig#enveloped-signature", "http://www.w3.org/2001/10/xml-exc-c14n#"],
  });
  signer.computeSignature(xml, { prefix: "ds", location: { reference: "//*[local-name(.)='" + issuerOf + "']/*[local-name(.)='Issuer']", action: "after" } });
  return signer.getSignedXml();
}

function encrypt(xml) {
  return new Promise((resolve, reject) => {
    xmlenc.encrypt(xml, {
      rsa_pub: createPublicKey(sp.cert).export({ type: "spki", format: "pem" }),
      pem: sp.cert,
      encryptionAlgorithm: "http://www.w3.org/2009/xmlenc11#aes128-gcm",
      keyEncryptionAlgorithm: "http://www.w3.org/2001/04/xmlenc#rsa-oaep-mgf1p",
      disallowEncryptionWithInsecureAlgorithm: true,
      warnInsecureAlgorithm: false,
    }, (error, result) => (error ? reject(error) : resolve(result)));
  });
}

async function answer({ requestId, acs, audience, utorid }) {
  const ns = 'xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"';
  let assertion = `<saml:Assertion ${ns} ID="${id()}" Version="2.0" IssueInstant="${at()}">`
    + `<saml:Issuer>${IDP}/idp</saml:Issuer>`
    + `<saml:Subject><saml:NameID Format="urn:oasis:names:tc:SAML:2.0:nameid-format:transient">${id()}</saml:NameID>`
    + `<saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer"><saml:SubjectConfirmationData NotOnOrAfter="${at(5 * 60e3)}" Recipient="${escape(acs)}" InResponseTo="${escape(requestId)}"/></saml:SubjectConfirmation></saml:Subject>`
    + `<saml:Conditions NotBefore="${at(-60e3)}" NotOnOrAfter="${at(5 * 60e3)}"><saml:AudienceRestriction><saml:Audience>${escape(audience)}</saml:Audience></saml:AudienceRestriction></saml:Conditions>`
    + `<saml:AuthnStatement AuthnInstant="${at()}" SessionIndex="${id()}"><saml:AuthnContext><saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef></saml:AuthnContext></saml:AuthnStatement>`
    + `<saml:AttributeStatement><saml:Attribute Name="urn:oid:1.3.6.1.4.1.5923.1.1.1.6" NameFormat="urn:oasis:names:tc:SAML:2.0:attrname-format:uri" FriendlyName="eduPersonPrincipalName"><saml:AttributeValue>${escape(utorid)}@utoronto.ca</saml:AttributeValue></saml:Attribute></saml:AttributeStatement>`
    + `</saml:Assertion>`;
  if (SIGN === "assertion" || SIGN === "both") assertion = sign(assertion, "Assertion", "Assertion");
  if (ENCRYPT) assertion = `<saml:EncryptedAssertion ${ns}>${await encrypt(assertion)}</saml:EncryptedAssertion>`;
  let response = `<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" ${ns} ID="${id()}" Version="2.0" IssueInstant="${at()}" Destination="${escape(acs)}" InResponseTo="${escape(requestId)}">`
    + `<saml:Issuer>${IDP}/idp</saml:Issuer><samlp:Status><samlp:StatusCode Value="urn:oasis:names:tc:SAML:2.0:status:Success"/></samlp:Status>`
    + assertion + `</samlp:Response>`;
  if (SIGN === "response" || SIGN === "both") response = sign(response, "Response", "Response");
  return Buffer.from(response).toString("base64");
}

const page = (body) => "<!doctype html><meta charset=utf-8><title>Stand-in Weblogin</title>"
  + "<body style=\"font: 20px/1.5 system-ui, sans-serif; max-width: 560px; margin: 60px auto; padding: 0 24px\">"
  + "<p style=\"background:#fff3b0;padding:8px 12px\">Stand-in for U of T Weblogin, for testing only. No password is checked.</p>" + body + "</body>";

createServer(async (request, response) => {
  const url = new URL(request.url, IDP);
  try {
    if (url.pathname === "/sso" && request.method === "GET") {
      const xml = inflateRawSync(Buffer.from(url.searchParams.get("SAMLRequest") || "", "base64")).toString();
      const requestId = /\sID="([^"]+)"/.exec(xml)?.[1];
      const acs = /AssertionConsumerServiceURL="([^"]+)"/.exec(xml)?.[1];
      const audience = /<(?:saml2?:)?Issuer[^>]*>([^<]+)</.exec(xml)?.[1];
      if (!requestId || !acs || !audience) throw new Error("not a sign-in request");
      const hidden = { requestId, acs, audience, relay: url.searchParams.get("RelayState") || "" };
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(page("<h1>Sign in</h1><form method=post action=/sso>"
        + Object.entries(hidden).map(([k, v]) => `<input type=hidden name=${k} value="${escape(v)}">`).join("")
        + "<label>UTORid <input name=utorid value=teststudent autofocus></label> <button>Sign in</button></form>"));
      return;
    }
    if (url.pathname === "/sso" && request.method === "POST") {
      let body = "";
      for await (const chunk of request) body += chunk;
      const form = new URLSearchParams(body);
      const saml = await answer({ requestId: form.get("requestId"), acs: form.get("acs"), audience: form.get("audience"), utorid: form.get("utorid") || "teststudent" });
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(page(`<p>Sending you back to the practice tool...</p><form method=post action="${escape(form.get("acs"))}">`
        + `<input type=hidden name=SAMLResponse value="${saml}"><input type=hidden name=RelayState value="${escape(form.get("relay") || "")}">`
        + "<noscript><button>Continue</button></noscript></form><script>document.forms[0].submit()</script>"));
      return;
    }
    if (url.pathname === "/logout") {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(page(`<h1>Signed out</h1><p><a href="${APP}/">Back to the practice tool</a></p>`));
      return;
    }
    response.writeHead(404).end();
  } catch (error) {
    response.writeHead(400, { "Content-Type": "text/plain" }).end(String(error.message || error));
  }
}).listen(IDP_PORT, () => console.log("Stand-in Weblogin on " + IDP + " (signs: " + SIGN + ", encrypts: " + ENCRYPT + ")"));

const app = spawn("npx", ["next", "dev", "-p", String(APP_PORT)], {
  cwd: APP_DIR,
  stdio: "inherit",
  env: {
    ...process.env,
    MOCK_AI: "1",
    SSO_IDP_SSO_URL: IDP + "/sso",
    SSO_IDP_ENTITY_ID: IDP + "/idp",
    SSO_IDP_CERT: idp.cert,
    SSO_IDP_LOGOUT_URL: IDP + "/logout",
    SSO_SP_KEY: sp.key,
    SSO_SP_CERT: sp.cert,
    SSO_PUBLIC_URL: APP,
    SSO_SESSION_SECRET: randomBytes(32).toString("base64url"),
  },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => { app.kill(signal); process.exit(0); });
app.on("exit", (code) => process.exit(code ?? 0));
