/** Full address geocoding requires a separately approved source and usage policy. */
export function addressUnavailable(request: Request) {
  const url = new URL(request.url);
  const address = url.searchParams.getAll("address");
  const invalid =
    request.url.length > 2048 ||
    address.length !== 1 ||
    !address[0]?.trim() ||
    address[0].length > 200;
  return Response.json(
    invalid
      ? { status: "invalid-input", reason: "Expected one bounded address" }
      : { status: "unavailable", reason: "address-geocoding-not-approved" },
    { status: invalid ? 400 : 501, headers: { "Cache-Control": "no-store" } },
  );
}
