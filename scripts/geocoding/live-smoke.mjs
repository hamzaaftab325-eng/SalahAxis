// Run only against a locally started candidate; one authorized provider request.
// Read credentials from the environment, never command arguments or stdout.
const provider = process.env.SA_GEOCODE_TEST_PROVIDER ?? "geoapify";
const key = process.env.SA_GEOCODE_TEST_KEY;
if (!["geoapify", "here", "google"].includes(provider) || !key) {
  console.error("Missing authorized test credentials or unsupported provider");
  process.exit(2);
}
try {
  const response = await fetch("http://127.0.0.1:3000/v1/geocode", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Geocoding-Provider": provider,
      "X-Geocoding-Key": key,
    },
    body: JSON.stringify({ address: "Faisal Mosque, Islamabad, Pakistan" }),
    signal: AbortSignal.timeout(15000),
    redirect: "error",
  });
  const body = await response.json();
  const valid =
    response.ok &&
    body.status === "candidates" &&
    Array.isArray(body.candidates) &&
    body.candidates.length > 0 &&
    body.candidates.every(
      (row) =>
        row.provider === provider &&
        Number.isFinite(row.coordinates?.latitude) &&
        Math.abs(row.coordinates.latitude) <= 90 &&
        Number.isFinite(row.coordinates?.longitude) &&
        Math.abs(row.coordinates.longitude) <= 180,
    ) &&
    !JSON.stringify(body).includes(key);
  console.log(
    JSON.stringify({ provider, httpStatus: response.status, passed: valid }),
  );
  process.exitCode = valid ? 0 : 1;
} catch {
  console.error(
    "Live verification failed; no raw provider response or credential printed",
  );
  process.exitCode = 1;
}
