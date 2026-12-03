"use client";

import { useEffect, useState } from "react";
import { Badge, Button, ButtonLink } from "@/design/components";
import { Cluster, Grid, Stack } from "@/design/layouts";

type Health = {
  service: string;
  status: "ok" | "degraded";
  phase: number;
  prayerEngine: string;
  astronomyEngine: string;
  geographyEngine: string;
  calculationServices: string;
  calendarEngine: string;
  qiblaEngine: string;
  islamicContent: {
    qiblaProbe: string;
    namesEngine: string;
    namesDataset: string;
    namesCandidateLicense: string;
    namesCandidateSha256: string;
    namesEvidenceRun: number;
    adhanAudio: string;
    adhanCandidateLicense: string;
    adhanCandidateSha256: string;
    adhanEvidenceRun: number;
    authorityReview: string;
    publicContent: string;
    evidenceScope: string;
  };
  calendar: {
    data: string;
    methods: {
      MATHEMATICAL: string;
      UAQ: string;
      HJCoSA: string;
      DIYANET: string;
    };
    uaqSource: string;
    uaqSha256: string;
    uaqFirstDate: string;
    uaqLastDate: string;
    ramadanProbe: string;
    authorityReview: string;
  };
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
  const calendar = object(data.calendar);
  const methods = object(calendar.methods);
  const content = object(data.islamicContent);
  if (
    data.service !== "SalahAxis" ||
    (data.status !== "ok" && data.status !== "degraded") ||
    typeof data.phase !== "number" ||
    !Number.isInteger(data.phase) ||
    ![
      "prayerEngine",
      "astronomyEngine",
      "geographyEngine",
      "calendarEngine",
      "qiblaEngine",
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
    ].every((key) => typeof geo[key] === "string") ||
    ![
      "data",
      "uaqSource",
      "uaqSha256",
      "uaqFirstDate",
      "uaqLastDate",
      "ramadanProbe",
      "authorityReview",
    ].every((key) => typeof calendar[key] === "string") ||
    !["MATHEMATICAL", "UAQ", "HJCoSA", "DIYANET"].every(
      (key) => typeof methods[key] === "string",
    ) ||
    ![
      "qiblaProbe",
      "namesEngine",
      "namesDataset",
      "namesCandidateLicense",
      "namesCandidateSha256",
      "adhanAudio",
      "adhanCandidateLicense",
      "adhanCandidateSha256",
      "authorityReview",
      "publicContent",
      "evidenceScope",
    ].every((key) => typeof content[key] === "string") ||
    !["namesEvidenceRun", "adhanEvidenceRun"].every(
      (key) =>
        typeof content[key] === "number" && Number.isSafeInteger(content[key]),
    )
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
  return <Badge tone={good ? "success" : "warning"}>{children}</Badge>;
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
    <article className="status-engine sa-site-card">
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
  const calendar = health?.calendar;
  const content = health?.islamicContent;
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
    <Stack gap="relaxed">
      <section
        className="status-heading sa-technical-heading"
        aria-labelledby="status-title"
      >
        <div>
          <p className="lp-eyebrow">Developer portal / Service health</p>
          <h1 id="status-title" tabIndex={-1}>
            API status
          </h1>
          <p>
            Live engineering checks, engine versions and geographic, calendar
            and Islamic content provenance.
          </p>
        </div>
        <Cluster gap="compact">
          <ButtonLink variant="subtle" href="/api/health">
            Raw JSON <span aria-hidden="true">↗</span>
          </ButtonLink>
          <Button
            variant="primary"
            onClick={refresh}
            disabled={state.kind === "loading"}
          >
            Refresh status
          </Button>
        </Cluster>
      </section>
      <section
        className="status-hero"
        aria-label="Current service status"
        aria-live="polite"
      >
        <div>
          <p className="sa-type-label status-kicker">Current health check</p>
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
      {health && geo && calendar && content && (
        <>
          <Grid columns={3} className="status-overview">
            <article className="sa-site-card">
              <h2>Engineering phase</h2>
              <strong>Phase {String(health.phase).padStart(2, "0")}</strong>
              <p>Reported by the API</p>
            </article>
            <article className="sa-site-card">
              <h2>Geographic data</h2>
              <strong>{geo.data === "verified" ? "Verified" : geo.data}</strong>
              <p>Fixed runtime data probe</p>
            </article>
            <article className="sa-site-card">
              <h2>Calculation services</h2>
              <strong>
                {health.calculationServices === "not-available"
                  ? "Not available"
                  : health.calculationServices === "native-candidate"
                    ? "Native API candidate"
                    : health.calculationServices}
              </strong>
              <p>Public release availability</p>
            </article>
          </Grid>
          <section className="status-section" aria-labelledby="engines-heading">
            <div className="status-section-heading">
              <h2 id="engines-heading">Engine versions</h2>
              <span>Deployed identifiers</span>
            </div>
            <Grid className="status-engine-grid">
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
              <Engine
                name="Calendar"
                version={health.calendarEngine}
                description="Hijri conversion and Ramadan integration."
              />
              <Engine
                name="Qibla"
                version={health.qiblaEngine}
                description="Independent true-north great-circle bearing."
              />
            </Grid>
          </section>
          <section className="status-section" aria-labelledby="data-heading">
            <div className="status-section-heading">
              <h2 id="data-heading">Geographic data &amp; runtime</h2>
              <a href="/data-notices">Source &amp; license notices ↗</a>
            </div>
            <div className="status-data sa-site-card">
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
            aria-labelledby="calendar-heading"
          >
            <div className="status-section-heading">
              <h2 id="calendar-heading">Calendar data &amp; methods</h2>
              <a href="/data-notices">Calendar source notices ↗</a>
            </div>
            <div className="status-data sa-site-card">
              <dl>
                <Field name="Calendar dataset probe" value={calendar.data} />
                <Field
                  name="Mathematical Hijri"
                  value={calendar.methods.MATHEMATICAL}
                />
                <Field name="Umm al-Qura" value={calendar.methods.UAQ} />
                <Field name="HJCoSA" value={calendar.methods.HJCoSA} />
                <Field name="Diyanet" value={calendar.methods.DIYANET} />
                <Field name="Umm al-Qura source" value={calendar.uaqSource} />
                <Field
                  name="Conversion coverage starts"
                  value={calendar.uaqFirstDate}
                />
                <Field
                  name="Conversion coverage ends"
                  value={calendar.uaqLastDate}
                />
                <Field
                  name="Ramadan integration probe"
                  value={calendar.ramadanProbe}
                />
                <Field
                  name="Religious authority review"
                  value={calendar.authorityReview}
                />
              </dl>
              <p className="status-note">
                The approved engineering scope includes Mathematical Hijri and
                ICU-derived Umm al-Qura. HJCoSA and Diyanet are deferred pending
                licensed sources. Calculated dates are not confirmed moon
                sightings; the native API is a limited engineering release.
              </p>
              <dl className="status-hash">
                <Field name="Umm al-Qura SHA-256" value={calendar.uaqSha256} />
              </dl>
            </div>
          </section>
          <section className="status-section" aria-labelledby="content-heading">
            <div className="status-section-heading">
              <h2 id="content-heading">Qibla &amp; Islamic content</h2>
              <a href="/data-notices">Content source notices ↗</a>
            </div>
            <div className="status-data sa-site-card">
              <dl>
                <Field name="Qibla runtime probe" value={content.qiblaProbe} />
                <Field name="Names engine probe" value={content.namesEngine} />
                <Field name="Names dataset" value={content.namesDataset} />
                <Field
                  name="Names candidate license"
                  value={content.namesCandidateLicense}
                />
                <Field name="Adhan candidate" value={content.adhanAudio} />
                <Field
                  name="Adhan candidate license"
                  value={content.adhanCandidateLicense}
                />
                <Field
                  name="Content authority review"
                  value={content.authorityReview}
                />
                <Field
                  name="Public Islamic content"
                  value={content.publicContent}
                />
              </dl>
              <p className="status-note">
                Qibla and the names engine use fixed internal runtime probes.
                Names and audio candidate evidence comes from recorded research
                tests, not live assets. Neither candidate is shipped or served
                until qualified review and rights verification pass. Exact API
                compatibility remains subject to contract acceptance.
              </p>
              <dl className="status-hash">
                <Field
                  name="Names candidate SHA-256"
                  value={content.namesCandidateSha256}
                />
                <Field
                  name="Adhan candidate SHA-256"
                  value={content.adhanCandidateSha256}
                />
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
            <details className="status-json sa-site-card">
              <summary>View formatted JSON</summary>
              <Cluster className="status-json-tools" gap="compact">
                <Button onClick={copyJson}>Copy JSON</Button>
                <span role="status">{copyStatus}</span>
              </Cluster>
              <pre
                className="sa-code-panel"
                role="region"
                aria-label="Health response JSON"
                tabIndex={0}
              >
                <code>{json}</code>
              </pre>
            </details>
          </section>
        </>
      )}
      <p className="status-disclaimer">
        Engineering status, not a religious timetable. This is a point-in-time
        engineering check, not an uptime history or confirmation of religious
        calculation accuracy. Public prayer and calendar results are calculated,
        not authority-confirmed. Unapproved content and live geocoding remain
        subject to release gates.
      </p>
    </Stack>
  );
}
