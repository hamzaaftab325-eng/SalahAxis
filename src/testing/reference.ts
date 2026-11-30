export type ReferenceExpectation = {
  id: string;
  url: string;
  httpStatus: number;
};

/** Offline integrity validation only. Reviewed fixture approval is still necessary. */
export async function verifyReferenceCapture(
  metadata: unknown,
  body: Uint8Array,
  expected: ReferenceExpectation,
): Promise<unknown> {
  if (!metadata || typeof metadata !== "object")
    throw new Error("Invalid metadata");
  const m = metadata as Record<string, unknown>;
  const url = new URL(expected.url);
  if (
    url.origin !== "https://api.aladhan.com" ||
    !url.pathname.startsWith("/v1/") ||
    url.username ||
    url.password
  )
    throw new Error("Unapproved reference origin");
  if (
    m.id !== expected.id ||
    m.url !== expected.url ||
    m.httpStatus !== expected.httpStatus ||
    m.captureStatus !== "captured" ||
    m.statusOK !== true ||
    m.formatOK !== true
  )
    throw new Error("Capture not accepted");
  if (
    typeof m.contentType !== "string" ||
    !m.contentType.includes("json") ||
    m.bytes !== body.byteLength
  )
    throw new Error("Capture format or length mismatch");
  const bytes = new Uint8Array(body);
  const digest = await crypto.subtle.digest("SHA-256", bytes.buffer);
  const hex = Array.from(new Uint8Array(digest), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
  if (m.sha256 !== hex) throw new Error("Capture checksum mismatch");
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}
