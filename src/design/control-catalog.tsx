"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";
import {
  Button,
  Field,
  LoadingButton,
  Radio,
  Skeleton,
  Slider,
  Textarea,
} from "./components";
import { PreviewCard } from "./components";
import { Grid, SectionHeading } from "./layouts";

export function Tooltip({
  text,
  children,
}: {
  text: string;
  children: ReactNode;
}) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return (
    <span
      className="sa-tooltip-wrap"
      onPointerEnter={() => setDismissed(false)}
    >
      <button
        type="button"
        className="sa-button sa-button-subtle"
        aria-describedby={id}
        onFocus={() => setDismissed(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setDismissed(true);
        }}
        onClick={() => setDismissed(false)}
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        className="sa-tooltip"
        data-dismissed={dismissed}
      >
        {text}
      </span>
    </span>
  );
}

export function ControlCatalog() {
  const radio = useId();
  const [density, setDensity] = useState("comfortable");
  const [level, setLevel] = useState(60);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section
      className="sa-wrap sa-section"
      id="control-library"
      aria-labelledby="control-library-title"
    >
      <SectionHeading
        id="control-library-title"
        label="Primitive states"
        title="Every control, every state."
      >
        Native controls, explicit labels and a consistent interaction contract.
      </SectionHeading>
      <Grid>
        <PreviewCard id="radio-slider-specimen" title="Density and range">
          <fieldset className="sa-fieldset">
            <legend>Display density</legend>
            <Radio
              name={radio}
              checked={density === "comfortable"}
              onChange={() => setDensity("comfortable")}
            >
              Comfortable
            </Radio>
            <Radio
              name={radio}
              checked={density === "compact"}
              onChange={() => setDensity("compact")}
            >
              Compact
            </Radio>
          </fieldset>
          <Field id="specimen-range" label={"Intensity: " + level + "%"}>
            <Slider
              id="specimen-range"
              min={0}
              max={100}
              value={level}
              onChange={(event) => setLevel(Number(event.target.value))}
            />
          </Field>
          <p className="sa-small">Selected density: {density}</p>
        </PreviewCard>
        <PreviewCard id="loading-specimen" title="Loading and contextual help">
          <Field id="specimen-notes" label="Local notes">
            <Textarea
              id="specimen-notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </Field>
          <LoadingButton busy={busy} onClick={() => setBusy(true)}>
            {busy ? "Processing specimen" : "Start specimen"}
          </LoadingButton>
          {busy ? (
            <Skeleton label="Loading local specimen" />
          ) : (
            <p className="sa-small">No operation is running.</p>
          )}
          <Button onClick={() => setBusy(false)} disabled={!busy}>
            Finish specimen
          </Button>
          <Tooltip text="This is an interactive local example, not a server request.">
            About this control
          </Tooltip>
        </PreviewCard>
      </Grid>
    </section>
  );
}
