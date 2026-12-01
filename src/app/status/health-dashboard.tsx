"use client";

import { useEffect, useState } from "react";

type Health = {
  service: string;
  status: "ok" | "degraded";
  phase: number;
  prayerEngine: string;
  astronomyEngine: string;
  geographyEngine: string;
  calculationServices: string;
  geography: {
    data: string;
    boundaryVersion: string;
    citySnapshot: string;
    timezoneRules: string;
    runtimeTzdb: string;
    ruleReference: string;
    ruleSha256: string;
    cuba2026fProbe: string;
  };
};

type Snapshot = { health: Health; receivedAt: string };
type RequestState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "ready"; snapshot: Snapshot };

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid health response");
  return value as Record<string, unknown>;
}

function parseHealth(value: unknown): Health {
  const data = object(value);
  const geo = object(data.geography);
  if (
    data.service !== "SalahAxis" ||
    (data.status !== "ok" && data.status !== "degraded") ||
    typeof data.phase !== "number" ||
    !Number.isInteger(data.phase) ||
    ![
      "prayerEngine",
      "astronomyEngine",
      "geographyEngine",
      "calculationServices",
    ].every((key) => typeof data[key] === "string") ||
    ![
      "data",
      "boundaryVersion",
      "citySnapshot",
      "timezoneRules",
      "runtimeTzdb",
      "ruleReference",
      "ruleSha256",
      "cuba2026fProbe",
    ].every((key) => typeof geo[key] === "string")
  )
    throw new Error("Invalid health response");
  return value as Health;
}

function Chip({
  children,
  good = false,
}: {
  children: string;
  good?: boolean;
}) {
  return (
    <span className={good ? "status-chip status-chip-good" : "status-chip"}>
      <span aria-hidden="true" />
      {children}
    </span>
  );
}

function Field({ name, value }: { name: string; value: string }) {
  return (
    <div className="status-field">
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Engine({
  name,
  version,
  description,
}: {
  name: string;
  version: string;
  description: string;
}) {
  return (
    <article className="status-engine">
      <h3>{name}</h3>
      <p className="status-version">{version}</p>
      <p>{description}</p>
    </article>
  );
}

export function HealthDashboard() {
  const [state, setState] = useState<RequestState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [copyStatus, setCopyStatus] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/health", {
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Health request failed");
        const health = parseHealth(await response.json());
        if (active)
          setState({
            kind: "ready",
            snapshot: { health, receivedAt: new Date().toISOString() },
          });
      } catch {
        if (active) setState({ kind: "error" });
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void load();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  function refresh() {
    setCopyStatus("");
    setState({ kind: "loading" });
    setAttempt((value) => value + 1);
  }

  const snapshot = state.kind === "ready" ? state.snapshot : null;
  const health = snapshot?.health;
  const geo = health?.geography;
  const healthy = health?.status === "ok";
  const json = health ? JSON.stringify(health, null, 2) : "";
  async function copyJson() {
    try {
      await navigator.clipboard.writeText(json);
      setCopyStatus("JSON copied.");
    } catch {
      setCopyStatus(
        "Clipboard unavailable. Select and copy the JSON manually.",
      );
    }
  }

  return (
    <>
      <section className="status-heading" aria-labelledby="status-title">
        <div>
          <p className="status-kicker">Developer portal / Service health</p>
          <h1 id="status-title">API status</h1>
          <p>
            Live engineering checks, engine versions and geographic data
            provenance.
          </p>
        </div>
        <div className="status-actions">
          <a
            className="status-button status-button-secondary"
            href="/api/health"
          >
            Raw JSON <span aria-hidden="true">↗</span>
          </a>
          <button
            className="status-button"
            type="button"
            onClick={refresh}
            disabled={state.kind === "loading"}
          >
            Refresh status
          </button>
        </div>
      </section>
      <section
        className="status-hero"
        aria-label="Current service status"
        aria-live="polite"
      >
        <div>
          <p className="status-kicker">Current health check</p>
          <h2>
            {state.kind === "loading"
              ? "Checking service…"
              : state.kind === "error"
                ? "Health unavailable"
                : healthy
                  ? "Service healthy"
                  : "Service degraded"}
          </h2>
          <p>
            {state.kind === "loading"
              ? "Retrieving the current API response."
              : state.kind === "error"
                ? "The health response could not be retrieved or validated. Retry to check again."
                : healthy
                  ? "The engineering health endpoint returned OK."
                  : "One or more engineering readiness checks did not pass."}
          </p>
        </div>
        <div className="status-hero-meta">
          <Chip good={healthy}>
            {state.kind === "loading"
              ? "Checking"
              : state.kind === "error"
                ? "Unavailable"
                : healthy
                  ? "Healthy"
                  : "Degraded"}
          </Chip>
          {snapshot && (
            <p>
              Retrieved{" "}
              <time dateTime={snapshot.receivedAt}>
                {snapshot.receivedAt.replace("T", " ").slice(0, 19)} UTC
              </time>
            </p>
          )}
        </div>
      </section>
      {health && geo && (
        <>
          <div className="status-overview">
            <article>
              <h2>Engineering phase</h2>
              <strong>Phase {String(health.phase).padStart(2, "0")}</strong>
              <p>Reported by the API</p>
            </article>
            <article>
              <h2>Geographic data</h2>
              <strong>{geo.data === "verified" ? "Verified" : geo.data}</strong>
              <p>Fixed runtime data probe</p>
            </article>
            <article>
              <h2>Calculation services</h2>
              <strong>
                {health.calculationServices === "not-available"
                  ? "Not available"
                  : health.calculationServices}
              </strong>
              <p>Public release availability</p>
            </article>
          </div>
          <section className="status-section" aria-labelledby="engines-heading">
            <div className="status-section-heading">
              <h2 id="engines-heading">Engine versions</h2>
              <span>Deployed identifiers</span>
            </div>
            <div className="status-engine-grid">
              <Engine
                name="Prayer"
                version={health.prayerEngine}
                description="Native prayer calculation logic."
              />
              <Engine
                name="Astronomy"
                version={health.astronomyEngine}
                description="Independent solar calculation engine."
              />
              <Engine
                name="Geography"
                version={health.geographyEngine}
                description="City, boundary and civil-time integration."
              />
            </div>
          </section>
          <section className="status-section" aria-labelledby="data-heading">
            <div className="status-section-heading">
              <h2 id="data-heading">Geographic data &amp; runtime</h2>
              <a href="/data-notices">Source &amp; license notices ↗</a>
            </div>
            <div className="status-data">
              <dl>
                <Field name="Boundary release" value={geo.boundaryVersion} />
                <Field name="City snapshot" value={geo.citySnapshot} />
                <Field name="Pinned timezone rules" value={geo.timezoneRules} />
                <Field name="Bundled runtime tzdb" value={geo.runtimeTzdb} />
                <Field name="Rule reference" value={geo.ruleReference} />
                <Field name="Cuba rule regression" value={geo.cuba2026fProbe} />
              </dl>
              <p className="status-note">
                The pinned rules can be newer than the bundled Node.js timezone
                database. The Cuba regression check verifies the reviewed rule
                snapshot in the fixed engineering probe.
              </p>
              <dl className="status-hash">
                <Field name="Rule SHA-256" value={geo.ruleSha256} />
              </dl>
            </div>
          </section>
          <section
            className="status-section"
            aria-labelledby="response-heading"
          >
            <div className="status-section-heading">
              <h2 id="response-heading">API response</h2>
              <code>GET /api/health</code>
            </div>
            <details className="status-json">
              <summary>View formatted JSON</summary>
              <div className="status-json-tools">
                <button
                  type="button"
                  className="status-button status-button-secondary"
                  onClick={copyJson}
                >
                  Copy JSON
                </button>
                <span role="status">{copyStatus}</span>
              </div>
              <pre>
                <code>{json}</code>
              </pre>
            </details>
          </section>
        </>
      )}
      <p className="status-disclaimer">
        This is a point-in-time engineering check, not an uptime history or
        confirmation of religious calculation accuracy. Public prayer and
        calendar calculation services remain subject to their release gates.
      </p>
    </>
  );
}
