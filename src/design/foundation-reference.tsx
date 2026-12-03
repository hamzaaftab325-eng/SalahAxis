import { Badge, ButtonLink, Field, TextInput } from "./components";
import {
  Cluster,
  Grid,
  SectionHeading,
  Split,
  Stack,
  Surface,
} from "./layouts";

const roles = [
  ["label", "Label", "12px"],
  ["xs", "Metadata", "13px"],
  ["sm", "Secondary", "14px"],
  ["ui", "Interface", "15px"],
  ["base", "Body", "16px"],
  ["lead", "Lead", "17px"],
  ["lg", "Emphasis", "18px"],
  ["xl", "Heading small", "20px"],
  ["card", "Card title", "21px"],
  ["subheading", "Subheading", "22px"],
  ["title", "Title", "24px"],
  ["heading", "Section heading", "28–44px"],
  ["display", "Display", "40–76px"],
  ["site-heading", "Product heading", "30–46px"],
] as const;

export function FoundationReference({ dark }: { dark: boolean }) {
  return (
    <section
      className="sa-wrap sa-section"
      id="foundation-reference"
      aria-labelledby="foundation-reference-title"
    >
      <SectionHeading
        id="foundation-reference-title"
        label="Foundation reference"
        title="Compose with the shared system."
      >
        Live token specimens and reusable technical surfaces. The examples are
        illustrative, not live service results.
      </SectionHeading>
      <div
        className="sa-shell sa-product-shell sa-reference"
        data-theme={dark ? "dark" : "light"}
        data-theme-preview="true"
        data-motion="off"
      >
        <Stack gap="relaxed">
          <Surface variant="product">
            <h3>Typography roles</h3>
            <Stack data-testid="foundation-type-reference">
              {roles.map(([key, label, size]) => (
                <div className="sa-reference-row" key={key}>
                  <p className="sa-type-secondary">
                    {label} · {size} ·{" "}
                    {key === "site-heading"
                      ? "--sa-site-heading"
                      : "--sa-text-" + key}
                  </p>
                  <p className="sa-reference-type" data-role={key}>
                    Faith. Time. Precision.
                  </p>
                </div>
              ))}
            </Stack>
          </Surface>
          <Surface variant="product">
            <h3>Responsive grid variants</h3>
            <Stack>
              {([2, 3, 4] as const).map((columns) => (
                <Grid
                  columns={columns}
                  key={columns}
                  data-testid={`reference-grid-${columns}`}
                >
                  {Array.from({ length: columns }, (_, index) => (
                    <Surface variant="product" key={index}>
                      Panel {index + 1}
                    </Surface>
                  ))}
                </Grid>
              ))}
              <Cluster gap="compact">
                <Badge>Compact stack or cluster</Badge>
                <Badge>Normal: 16px</Badge>
                <Badge>Relaxed: 32px</Badge>
              </Cluster>
            </Stack>
          </Surface>
          <Split>
            <Surface variant="product">
              <Stack>
                <h3>API request and response</h3>
                <Field id="reference-endpoint" label="Example endpoint">
                  <TextInput
                    id="reference-endpoint"
                    value="/v1/methods"
                    readOnly
                  />
                </Field>
                <pre
                  className="sa-code-panel"
                  role="region"
                  aria-label="Illustrative JSON"
                  tabIndex={0}
                >
                  <code>{JSON.stringify({ example: true }, null, 2)}</code>
                </pre>
                <ButtonLink href="/api-viewer">Open API Explorer</ButtonLink>
              </Stack>
            </Surface>
            <Surface variant="product">
              <Stack>
                <h3>Service and source notices</h3>
                <Cluster>
                  <Badge tone="success">Example ready</Badge>
                  <Badge tone="warning">Example pending</Badge>
                  <Badge tone="danger">Example unavailable</Badge>
                </Cluster>
                <p>
                  Use explicit status text and named sources. Never present
                  example values as actual engineering or religious results.
                </p>
                <Cluster>
                  <ButtonLink href="/status" variant="subtle">
                    Service Status
                  </ButtonLink>
                  <ButtonLink href="/data-notices" variant="subtle">
                    Data Notices
                  </ButtonLink>
                </Cluster>
              </Stack>
            </Surface>
          </Split>
        </Stack>
      </div>
    </section>
  );
}
