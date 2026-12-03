"use client";

import { useState } from "react";
import { SiteHeader, SiteFooter, FaqList } from "./site-shell";
import { Cluster, Container, Grid, Section, Split, Stack } from "./layouts";
import {
  Button,
  ButtonLink,
  Field,
  Select,
  TextInput,
  Badge,
} from "./components";
import {
  DateInput,
  Feedback,
  Surface,
  SectionHeading,
} from "./site-primitives";

export function SiteCatalog() {
  const [dark, setDark] = useState(false);
  const [date, setDate] = useState("2026-12-03");
  const [feedback, setFeedback] = useState<
    "loading" | "empty" | "error" | "success"
  >("loading");
  const [tone, setTone] = useState<"surface" | "navy">("surface");
  return (
    <section className="sa-wrap sa-section" id="site-foundation">
      <h2>Production site foundation</h2>
      <p>
        Shared site shell and product controls. Toggle the specimen without
        changing site preferences.
      </p>
      <details>
        <summary>Open production site foundation specimen</summary>
        <div
          className="sa-shell sa-product-shell lp-shell"
          data-theme={dark ? "dark" : "light"}
          data-motion="off"
          data-theme-preview="true"
        >
          <Button
            onClick={() => setTone(tone === "surface" ? "navy" : "surface")}
          >
            Switch header variant
          </Button>
          <SiteHeader
            activePath="/design-system"
            tone={tone}
            dark={dark}
            toggleTheme={() => setDark(!dark)}
            search
            primaryAction={
              <ButtonLink href="/prayer-times" className="lp-gold">
                Prayer Times
              </ButtonLink>
            }
          />
          <Surface variant="product">
            <SectionHeading
              eyebrow="Product controls"
              title="Reusable fields and states"
            />
            <Button variant="primary">Primary action</Button>{" "}
            <ButtonLink href="/prayer-times" className="lp-gold">
              Prayer Times
            </ButtonLink>{" "}
            <Button disabled>Disabled</Button>
            <Field label="Date" id="site-example-date">
              <DateInput
                id="site-example-date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </Field>
            <Field label="Specimen city search" id="site-example-city">
              <TextInput id="site-example-city" placeholder="Search city" />
            </Field>
            <Field label="Convention" id="site-example-method">
              <Select id="site-example-method">
                <option>Standard</option>
                <option>Hanafi</option>
              </Select>
            </Field>
            <Badge tone="warning">Calculated guidance</Badge>
            <Field label="Feedback preview" id="site-example-feedback">
              <Select
                id="site-example-feedback"
                value={feedback}
                onChange={(event) => {
                  const value = event.target.value;
                  if (
                    value === "loading" ||
                    value === "empty" ||
                    value === "error" ||
                    value === "success"
                  )
                    setFeedback(value);
                }}
              >
                <option value="loading">Loading</option>
                <option value="empty">Empty</option>
                <option value="error">Error</option>
                <option value="success">Success</option>
              </Select>
            </Field>
            <Feedback
              tone={feedback}
              {...(feedback === "error"
                ? { retry: () => setFeedback("success") }
                : {})}
            >
              {feedback === "loading"
                ? "Resolving location…"
                : feedback === "empty"
                  ? "No matching results."
                  : feedback === "error"
                    ? "Calculation unavailable."
                    : "Schedule ready."}
            </Feedback>
            <FaqList
              items={[
                {
                  q: "Where should future pages import controls?",
                  a: "Use src/design/components, site-primitives and site-shell. Put route-specific data fetching and layout in the route's own module.",
                },
              ]}
            />
          </Surface>
          <Container data-testid="layout-foundation">
            <Section density="compact">
              <SectionHeading
                eyebrow="Shared layout"
                title="Responsive layout primitives"
              />
              <Stack gap="relaxed">
                <Grid columns={3} data-testid="layout-grid">
                  <Surface variant="product">One</Surface>
                  <Surface variant="product">Two</Surface>
                  <Surface variant="product">Three</Surface>
                </Grid>
                <Split data-testid="layout-split">
                  <Surface variant="product">Editorial content</Surface>
                  <Surface variant="product">Supporting content</Surface>
                </Split>
                <Cluster gap="compact">
                  <Badge>Compact gap</Badge>
                  <Badge>Wrapping layout</Badge>
                </Cluster>
              </Stack>
            </Section>
            <Section>
              <Container width="narrow" data-testid="layout-reading">
                <div className="sa-prose">
                  <p className="sa-type-body">
                    Body text, 16px at default zoom.
                  </p>
                  <p className="sa-type-secondary">Secondary text, 14px.</p>
                  <p className="sa-type-label">Label text, 12px.</p>
                </div>
              </Container>
            </Section>
            <Section density="spacious">
              <p>Spacious section rhythm.</p>
            </Section>
          </Container>
          <SiteFooter year={2026} tone={tone === "navy" ? "navy" : "green"} />
        </div>
      </details>
    </section>
  );
}
