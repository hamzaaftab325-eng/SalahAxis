"use client";

import { useState } from "react";
import { calculateQibla } from "@/engines/qibla";
import { Accordion, Dialog, Notice, Tabs } from "./advanced";
import { Badge, Button, PreviewCard } from "./components";
import { Icon, iconPaths, type IconName } from "./icons";
import { Grid, SectionHeading, Stack } from "./layouts";
import {
  BearingInstrument,
  Countdown,
  DateDisplay,
  PrayerTimetable,
  SolarJourney,
} from "./product";
import { EditorialBlock, FeatureDirectory, SectionFooter } from "./sections";

const bearing = calculateQibla({ latitude: 33.6844, longitude: 73.0479 });

export function SystemCatalog() {
  const [confirmed, setConfirmed] = useState(false);
  const [darkSample, setDarkSample] = useState(false);
  return (
    <>
      <section
        className="sa-wrap sa-section"
        id="icons"
        aria-labelledby="icon-title"
      >
        <SectionHeading
          id="icon-title"
          label="03 / Iconography"
          title="One visual language."
        >
          Original 24-unit vectors with consistent strokes and optical sizing.
          Icons paired with text are decorative.
        </SectionHeading>
        <div className="sa-icon-grid">
          {(Object.keys(iconPaths) as IconName[]).map((name) => (
            <div className="sa-icon-specimen" key={name}>
              <Icon name={name} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </section>
      <section
        className="sa-wrap sa-section"
        id="advanced"
        aria-labelledby="advanced-title"
      >
        <SectionHeading
          id="advanced-title"
          label="04 / Interactions"
          title="Reusable interaction patterns."
        >
          Keyboard-native controls, focus restoration and explicit states.
        </SectionHeading>
        <Grid>
          <PreviewCard id="dialog-specimen" title="Dialog">
            <p>Native modal with focus return and Escape dismissal.</p>
            <Dialog
              title="Confirm specimen"
              trigger="Open specimen dialog"
              onConfirm={() => setConfirmed(true)}
            >
              <p>This action changes local specimen state only.</p>
            </Dialog>
            <Badge tone={confirmed ? "success" : "neutral"}>
              {confirmed ? "Confirmed locally" : "Not confirmed"}
            </Badge>
          </PreviewCard>
          <PreviewCard id="tabs-specimen" title="Tabs">
            <Tabs
              label="Example panels"
              items={[
                {
                  id: "summary",
                  label: "Summary",
                  content: <p>Component overview.</p>,
                },
                {
                  id: "details",
                  label: "Details",
                  content: (
                    <p>Keyboard navigation follows reading direction.</p>
                  ),
                },
              ]}
            />
          </PreviewCard>
          <PreviewCard id="accordion-specimen" title="Accordion">
            <Accordion
              items={[
                {
                  id: "space",
                  title: "Spacing guidance",
                  content: <p>Use the shared spacing scale.</p>,
                },
                {
                  id: "focus",
                  title: "Focus guidance",
                  content: <p>Keep the visible focus indicator.</p>,
                },
              ]}
            />
          </PreviewCard>
          <PreviewCard id="notice-specimen" title="Feedback">
            <Notice tone="success" title="Action complete">
              The specimen is ready.
            </Notice>
            <Notice tone="warning" title="Review required">
              Approval remains separate.
            </Notice>
            <Notice tone="danger" title="Unavailable">
              Do not invent missing results.
            </Notice>
          </PreviewCard>
        </Grid>
      </section>
      <section
        className="sa-wrap sa-section"
        id="product-specimens"
        aria-labelledby="product-title"
      >
        <SectionHeading
          id="product-title"
          label="05 / Product components"
          title="Built for Islamic time."
        >
          Presentational components accept data from callers. Missing values
          remain unavailable; these are not live religious timetables.
        </SectionHeading>
        <Grid>
          <PreviewCard id="countdown-specimen" title="Circular countdown">
            <Countdown
              prayer={null}
              remainingSeconds={null}
              intervalSeconds={null}
            />
          </PreviewCard>
          <PreviewCard
            id="compact-countdown-specimen"
            title="Compact countdown"
          >
            <Countdown
              prayer={null}
              remainingSeconds={null}
              intervalSeconds={null}
              variant="compact"
            />
          </PreviewCard>
          <PreviewCard id="solar-specimen" title="Solar Journey">
            <SolarJourney
              sunrise={null}
              sunset={null}
              solarNoon={null}
              daylightMinutes={null}
              progress={null}
            />
          </PreviewCard>
          <PreviewCard id="timetable-specimen" title="Prayer rows">
            <PrayerTimetable times={{}} />
          </PreviewCard>
          <PreviewCard id="bearing-specimen" title="True-north instrument">
            <BearingInstrument
              bearing={
                bearing.status === "calculated" ? bearing.direction : null
              }
            />
            <p className="sa-small">
              Calculated for sample Islamabad coordinates, not a device heading.
            </p>
          </PreviewCard>
          <PreviewCard id="date-specimen" title="Date presentation">
            <DateDisplay
              day={null}
              month={null}
              year={null}
              caption="Calculated date required. No authority confirmation."
            />
          </PreviewCard>
        </Grid>
      </section>
      <section
        className="sa-wrap sa-section"
        id="section-specimens"
        aria-labelledby="sections-title"
      >
        <SectionHeading
          id="sections-title"
          label="06 / Composition"
          title="Sections before pages."
        >
          Independent reusable section patterns. This is a library, not the
          assembled homepage.
        </SectionHeading>
        <Stack gap="relaxed">
          <FeatureDirectory />
          <EditorialBlock title="Editorial layout">
            <p>
              Use useful content, a readable line length and clear internal
              links. One heading should introduce one subject.
            </p>
            <a href="/data-notices">Read the data and licensing notices</a>
          </EditorialBlock>
          <SectionFooter />
          <PreviewCard id="motion-specimen" title="Motion and contrast">
            <Button
              onClick={() => setDarkSample((value) => !value)}
              aria-pressed={darkSample}
            >
              <Icon name="moon" /> Toggle sample surface
            </Button>
            <div className="sa-motion-specimen" data-inverted={darkSample}>
              <Icon name="layers" />
              <strong>Surface transition</strong>
              <span>Respects the global motion setting.</span>
            </div>
          </PreviewCard>
        </Stack>
      </section>
    </>
  );
}
