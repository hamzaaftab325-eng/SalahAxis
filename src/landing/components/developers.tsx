"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { Section } from "@/design/layouts";
import { type Dashboard } from "@/landing/data";

function JsonCode({ value }: { value: string }) {
  return (
    <code>
      {value
        .split(/("(?:[^"\\]|\\.)*"|\b(?:true|false|null)\b)/g)
        .map((piece, index) => (
          <span
            key={index}
            className={
              piece.startsWith('"')
                ? "lp-code-string"
                : /^(true|false|null)$/.test(piece)
                  ? "lp-code-literal"
                  : undefined
            }
          >
            {piece}
          </span>
        ))}
    </code>
  );
}

export function Developers({ data }: { data: Dashboard | null }) {
  const [message, setMessage] = useState("");
  const body = data ? JSON.stringify(data.raw, null, 2) : "";
  const [endpoint, query] = (data?.path ?? "/v1/methods").split("?");
  return (
    <Section
      className="sa-container lp-developers"
      id="developers"
      aria-labelledby="lp-developer-title"
    >
      <div>
        <p className="lp-eyebrow">Built for developers</p>
        <h2 id="lp-developer-title">Build with SalahAxis.</h2>
        <p>
          Integrate Islamic calculation services into your websites, mobile apps
          and digital experiences.
        </p>
        <div className="lp-developer-meta">
          <span>
            <Icon name="code" /> REST API
          </span>
          <span>
            <Icon name="layers" /> JSON responses
          </span>
          <span>
            <Icon name="settings" /> Configurable methods
          </span>
        </div>
        <ButtonLink href="/api-viewer" className="lp-gold">
          Open API Explorer
          <Icon name="arrow" />
        </ButtonLink>
      </div>
      <div className="lp-developer-console">
        <div className="lp-console-top">
          <span>
            <Icon name="code" /> Native API workspace
          </span>
          <span>{body ? "Calculated response" : "Awaiting calculation"}</span>
        </div>
        <div className="lp-code-panels">
          <div className="lp-code-window">
            <div className="lp-code-head">
              <span aria-hidden="true">01</span>
              <strong>Request</strong>
              <Button
                className="lp-copy"
                disabled={!data}
                onClick={() => {
                  void navigator.clipboard
                    .writeText("GET " + data?.path)
                    .then(() => setMessage("Request copied"))
                    .catch(() => setMessage("Copy unavailable"));
                }}
              >
                Copy request
              </Button>
            </div>
            <pre aria-label="API request" tabIndex={0}>
              <code>
                <span className="lp-code-literal">GET </span>
                {endpoint}
                {query?.split("&").map((parameter, index) => (
                  <span className="lp-request-parameter" key={parameter}>
                    {"\n  " + (index === 0 ? "?" : "&") + parameter}
                  </span>
                ))}
              </code>
            </pre>
          </div>
          <div className="lp-code-window">
            <div className="lp-code-head">
              <span aria-hidden="true">02</span>
              <strong>Response (JSON)</strong>
              <Button
                className="lp-copy"
                disabled={!body}
                onClick={() => {
                  void navigator.clipboard
                    .writeText(body)
                    .then(() => setMessage("Copied"))
                    .catch(() => setMessage("Copy unavailable"));
                }}
              >
                Copy
              </Button>
            </div>
            <pre aria-label="API response preview" tabIndex={0}>
              <JsonCode value={body || "Waiting for a native response…"} />
            </pre>
            <span className="lp-code-status" role="status">
              {message ||
                (body
                  ? "Actual native response · scroll to inspect"
                  : "No fabricated response")}
            </span>
          </div>
        </div>
      </div>
    </Section>
  );
}
