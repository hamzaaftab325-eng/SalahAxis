"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
const fallback =
  "/v1/timings/01-12-2026?latitude=33.6844&longitude=73.0479&method=1";
function safePath(path: string) {
  if (
    path.length > 2048 ||
    !/^\/v1\/(?:timings(?:ByCity)?|calendar(?:ByCity)?|qibla|methods|gToH|hToG)(?:\/|\?|$)/.test(
      path,
    ) ||
    path.includes("\\") ||
    path.includes("#")
  )
    return null;
  const url = new URL(path, "https://salahaxis.invalid");
  if (
    url.origin !== "https://salahaxis.invalid" ||
    !/^\/v1\/(?:timings(?:ByCity)?|calendar(?:ByCity)?|qibla|methods|gToH|hToG)(?:\/|$)/.test(
      url.pathname,
    ) ||
    Array.from(url.searchParams.keys()).some((k) =>
      /key|token|secret|password|address/i.test(k),
    )
  )
    return null;
  return url.pathname + url.search;
}
export function Viewer() {
  const params = useSearchParams();
  const start = safePath(params.get("request") ?? fallback) ?? fallback;
  const [path, setPath] = useState(start),
    [submitted, setSubmitted] = useState(start),
    [pretty, setPretty] = useState(true),
    [revision, setRevision] = useState(0),
    [copy, setCopy] = useState("");
  const [response, setResponse] = useState<{
    key: string;
    status: number;
    body: unknown;
    error: string;
  } | null>(null);
  const key = submitted + ":" + revision;
  const active = response?.key === key ? response : null;
  const valid = safePath(path);
  useEffect(() => {
    const controller = new AbortController();
    void fetch(submitted, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
      .then(async (r) => {
        const body: unknown = await r.json();
        if (!controller.signal.aborted)
          setResponse({ key, status: r.status, body, error: "" });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResponse({
            key,
            status: 0,
            body: null,
            error: "The response could not be retrieved.",
          });
      });
    return () => controller.abort();
  }, [submitted, key]);
  const text =
    active && !active.error
      ? JSON.stringify(active.body, null, pretty ? 2 : 0)
      : "";
  return (
    <main className="home-shell home-viewer">
      <div className="home-wrap">
        <Link href="/">← Back to SalahAxis</Link>
        <h1>API response viewer</h1>
        <p>
          Inspect the actual native REST response without changing its contract.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) {
              setSubmitted(valid);
              setRevision((v) => v + 1);
              setCopy("");
            }
          }}
        >
          <label htmlFor="request-path">GET endpoint</label>
          <input
            id="request-path"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            maxLength={2048}
          />
          <button
            className="home-button home-primary"
            disabled={!valid}
            type="submit"
          >
            Send request
          </button>
        </form>
        {!valid && (
          <p role="status">
            Choose a supported public read-only endpoint. Credentials and
            address requests are not accepted here.
          </p>
        )}
        <div className="home-viewer-bar">
          <strong>
            {active
              ? active.status
                ? "HTTP " + active.status
                : "Request failed"
              : "Requesting…"}
          </strong>
          <button
            type="button"
            className="home-button home-outline"
            aria-pressed={pretty}
            onClick={() => setPretty((v) => !v)}
          >
            {pretty ? "Compact JSON" : "Pretty print"}
          </button>
          <button
            className="home-button home-outline"
            type="button"
            disabled={!text}
            onClick={() => {
              void navigator.clipboard
                .writeText(text)
                .then(() => setCopy("Copied"))
                .catch(() => setCopy("Copy unavailable"));
            }}
          >
            Copy JSON
          </button>
          <a href={submitted}>Raw JSON</a>
          <span role="status">{copy}</span>
        </div>
        {active?.error ? (
          <p role="status">{active.error}</p>
        ) : (
          <pre aria-label="API response">
            <code>{text || "Loading…"}</code>
          </pre>
        )}
      </div>
    </main>
  );
}
