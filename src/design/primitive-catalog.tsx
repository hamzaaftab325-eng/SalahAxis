"use client";

import { useState } from "react";
import { Badge, Button, Field, PreviewCard, Switch } from "./components";

export function PrimitiveCatalog() {
  const [label, setLabel] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [saved, setSaved] = useState("");
  const [selected, setSelected] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const invalid = attempted && label.trim().length === 0;
  function reset() {
    setLabel("");
    setAttempted(false);
    setSaved("");
    setSelected(false);
    setEnabled(false);
  }
  return (
    <section
      className="sa-wrap sa-section"
      id="primitives"
      aria-labelledby="primitive-title"
    >
      <div className="sa-section-head">
        <div>
          <p className="sa-kicker">Foundations / Primitives</p>
          <h2 id="primitive-title">The component catalog.</h2>
        </div>
        <p>
          Real controls, consistent tokens and documented states. Local
          specimens only; nothing here changes API settings.
        </p>
      </div>
      <div className="sa-lab-grid">
        <PreviewCard id="button-specimens" title="Buttons and feedback">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setAttempted(true);
              if (label.trim()) setSaved(label.trim());
            }}
          >
            <Field id="specimen-label" label="Specimen label">
              <input
                id="specimen-label"
                value={label}
                onChange={(event) => {
                  setLabel(event.target.value);
                  setSaved("");
                }}
                aria-invalid={invalid}
                aria-describedby="specimen-help"
              />
              <p
                id="specimen-help"
                className={invalid ? "sa-field-error" : "sa-field-hint"}
              >
                {invalid
                  ? "Enter a label before applying."
                  : "A local label for testing the form state."}
              </p>
            </Field>
            <div className="sa-actions">
              <Button type="submit" variant="primary">
                Apply specimen
              </Button>
              <Button onClick={reset}>Reset specimen</Button>
            </div>
          </form>
          <div className="sa-specimen-row">
            <Button variant="ghost" onClick={() => setSaved("Draft")}>
              Preview draft
            </Button>
            <Button variant="danger" onClick={reset}>
              Clear specimen
            </Button>
            <Button disabled>Unavailable action</Button>
          </div>
          <p className="sa-specimen-output" aria-live="polite">
            {saved ? "Applied: " + saved : "No local changes applied."}
          </p>
        </PreviewCard>
        <PreviewCard id="control-specimens" title="Selection and disclosure">
          <label className="sa-check">
            <input
              type="checkbox"
              checked={selected}
              onChange={(event) => setSelected(event.target.checked)}
            />
            Select specimen
          </label>
          <Switch checked={enabled} onChange={setEnabled}>
            Enable specimen preference
          </Switch>
          <div className="sa-specimen-row">
            <Badge tone={selected ? "success" : "neutral"}>
              {selected ? "Selected" : "Not selected"}
            </Badge>
            <Badge tone={enabled ? "success" : "neutral"}>
              {enabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          <details className="sa-disclosure">
            <summary>Component usage notes</summary>
            <p>
              Use a checkbox for selection, a switch for a binary preference,
              and a disclosure to reveal supporting information.
            </p>
          </details>
        </PreviewCard>
        <PreviewCard id="badge-specimens" title="Semantic states">
          <div className="sa-specimen-row">
            <Badge>Neutral</Badge>
            <Badge tone="success">Available</Badge>
            <Badge tone="warning">Review pending</Badge>
            <Badge tone="danger">Unavailable</Badge>
          </div>
          <p className="sa-small">
            Status labels retain their meaning without relying on color alone.
          </p>
        </PreviewCard>
        <PreviewCard id="spacing-specimens" title="Spacing and density">
          <div className="sa-spacing-scale">
            {[8, 16, 24, 32, 48, 64].map((step) => (
              <div className="sa-spacing-sample" key={step} data-step={step}>
                <span>{step}px</span>
                <span aria-hidden="true" />
              </div>
            ))}
          </div>
          <p className="sa-small">
            The base control height is 44px. Use 52px for prominent actions.
          </p>
        </PreviewCard>
      </div>
    </section>
  );
}
