import type { ReactNode } from "react";
import { ButtonLink } from "./components";
import { Icon, type IconName } from "./icons";
import { Grid, Surface } from "./layouts";

export function FeatureTile({
  title,
  description,
  icon,
  href,
  children,
  tone = "default",
}: {
  title: string;
  description: string;
  icon: IconName;
  href: string;
  children?: ReactNode;
  tone?: "default" | "quiet" | "brand";
}) {
  return (
    <Surface tone={tone} className="sa-feature-tile">
      <Icon name={icon} />
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
      <ButtonLink href={href} variant="subtle">
        Inspect component <Icon name="arrow" />
      </ButtonLink>
    </Surface>
  );
}

export function FeatureDirectory() {
  return (
    <Grid columns={3}>
      <FeatureTile
        title="Prayer time"
        description="Timetable and circular countdown."
        icon="clock"
        href="#countdown-specimen"
        tone="brand"
      />
      <FeatureTile
        title="Direction"
        description="A true-north bearing instrument."
        icon="compass"
        href="#bearing-specimen"
      />
      <FeatureTile
        title="Islamic dates"
        description="Clear, calculated date presentation."
        icon="calendar"
        href="#date-specimen"
        tone="quiet"
      />
    </Grid>
  );
}

export function EditorialBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="sa-editorial-block">
      <h3>{title}</h3>
      <div>{children}</div>
    </div>
  );
}

export function SectionFooter() {
  return (
    <div className="sa-section-footer">
      <strong>SalahAxis</strong>
      <nav aria-label="Footer specimen links">
        <a href="#primitives">Components</a>
        <a href="/status">Service status</a>
        <a href="/data-notices">Data notices</a>
      </nav>
    </div>
  );
}
