// The held enquiry's release link: encrypted since 24 Dec 2026, while links
// made before that (signed, but readable) still open until they expire.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
// @ts-expect-error: node --test needs the .ts extension (tsc does not allow it here)
import { RELEASE_PATH, RELEASE_TTL_MS, signReleaseToken, SITE_ORIGIN, verifyReleaseToken } from "./contactEnquiry.ts";

const ENQUIRY = {
  name: "Matt Testname",
  email: "matt.ignore@example.com",
  company: "Ignore Pictures",
  brief: "Test. Ignore. We’d like a 30 second advert – please ring 07700 900123 after 5.",
};
const PRIVATE = [...Object.values(ENQUIRY), "Testname", "advert", "900123"];
const SECRET = "test-secret-0123456789abcdef";
const OTHER_SECRET = "another-secret-0123456789";
const NOW = Date.UTC(2026, 11, 24, 12);

/** A token exactly as this site made them before 24 Dec 2026: signed, but readable. */
function oldToken(secret = SECRET): string {
  const payload = JSON.stringify({ v: 1, site: "klaxon", exp: NOW + RELEASE_TTL_MS, e: ENQUIRY });
  const encoded = Buffer.from(payload, "utf8").toString("base64url");
  return `${encoded}.${createHmac("sha256", secret).update(encoded).digest("base64url")}`;
}

const link = (token: string) => `${SITE_ORIGIN}${RELEASE_PATH}?token=${encodeURIComponent(token)}`;

/** Everything in PRIVATE that can be read in the text, plainly, URL-decoded or through base64 at any offset. */
function readable(text: string): string[] {
  const views = [text, decodeURIComponent(text)];
  for (const run of decodeURIComponent(text).split(/[^A-Za-z0-9_+/-]+/)) {
    for (let offset = 0; offset < 4; offset++) views.push(Buffer.from(run.slice(offset), "base64").toString("utf8"));
  }
  return PRIVATE.filter((value) => views.some((view) => view.toLowerCase().includes(value.toLowerCase())));
}

/** The same token with one character changed. */
function changed(token: string, index: number): string {
  return token.slice(0, index) + (token[index] === "A" ? "B" : "A") + token.slice(index + 1);
}

describe("held enquiry release links", () => {
  it("cannot be read: no name, email, phone or message, plainly or in base64", async () => {
    assert.deepEqual(readable(link(await signReleaseToken(ENQUIRY, SECRET, NOW))), []);
    // The same check does read an old link, so it would notice.
    assert.deepEqual(readable(link(oldToken())), PRIVATE);
  });

  it("opens to exactly the enquiry that was held", async () => {
    const token = new URL(link(await signReleaseToken(ENQUIRY, SECRET, NOW))).searchParams.get("token") ?? "";
    assert.deepEqual(await verifyReleaseToken(token, SECRET, NOW), { status: "valid", enquiry: ENQUIRY });
  });

  it("is different every time, even for the same enquiry", async () => {
    assert.notEqual(await signReleaseToken(ENQUIRY, SECRET, NOW), await signReleaseToken(ENQUIRY, SECRET, NOW));
  });

  it("expires after 30 days", async () => {
    const token = await signReleaseToken(ENQUIRY, SECRET, NOW);
    assert.equal((await verifyReleaseToken(token, SECRET, NOW + RELEASE_TTL_MS - 1)).status, "valid");
    assert.equal((await verifyReleaseToken(token, SECRET, NOW + RELEASE_TTL_MS)).status, "expired");
  });

  it("is refused with the wrong secret, or when any part is changed, cut or extended", async () => {
    const token = await signReleaseToken(ENQUIRY, SECRET, NOW);
    assert.deepEqual(await verifyReleaseToken(token, OTHER_SECRET, NOW), { status: "invalid" });
    for (let i = 0; i < token.length; i++) {
      assert.equal((await verifyReleaseToken(changed(token, i), SECRET, NOW)).status, "invalid", `character ${i}`);
    }
    const [marker, iv, sealed] = token.split(".");
    for (const bad of ["", ".", "..", "v2..", "v2.a.b", `${iv}.${sealed}`, `${marker}.${iv}`, `${marker}.${iv}.`, token.slice(0, -4), `${token}A`, `${token}=`, `${token}.x`, `v3.${iv}.${sealed}`]) {
      assert.equal((await verifyReleaseToken(bad, SECRET, NOW)).status, "invalid", bad);
    }
  });

  it("still opens an old signed link, until that link expires", async () => {
    assert.deepEqual(await verifyReleaseToken(oldToken(), SECRET, NOW), { status: "valid", enquiry: ENQUIRY });
    assert.equal((await verifyReleaseToken(oldToken(), SECRET, NOW + RELEASE_TTL_MS)).status, "expired");
  });

  it("refuses an old link with the wrong secret, or changed", async () => {
    assert.equal((await verifyReleaseToken(oldToken(OTHER_SECRET), SECRET, NOW)).status, "invalid");
    const token = oldToken();
    for (const index of [0, 40, token.indexOf(".") + 1, token.length - 1]) {
      assert.equal((await verifyReleaseToken(changed(token, index), SECRET, NOW)).status, "invalid", `character ${index}`);
    }
  });

  it("is no longer than an old link", async () => {
    assert.ok(link(await signReleaseToken(ENQUIRY, SECRET, NOW)).length <= link(oldToken()).length);
  });
});
