"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { calculateQibla, KAABA } from "@/engines/qibla";
import { defaultLocation, type Location } from "@/product/location";
import { LocationPicker, locationLabel } from "@/product/location-picker";
import { useDeviceLocation } from "@/product/use-device-location";
import {
  ProductHeader,
  ProductShell,
  SiteFooter,
  SitePreferences,
} from "@/design/site-shell";
import { useSiteMotion, useSiteTheme } from "@/design/site-theme";
import { Button, ButtonLink } from "@/design/components";
import { Container } from "@/design/layouts";
import { Feedback } from "@/design/site-primitives";
import { Icon } from "@/design/product-icons";
import { Compass } from "./compass";
import {
  coordinateLabel,
  distanceToKaaba,
  resolveDefaultCity,
  type CoordinateLocation,
} from "./location";
import { QiblaAbout, QiblaContent } from "./content";

export function QiblaFinder({ year }: { year: number }) {
  const { dark, toggleTheme } = useSiteTheme();
  const { motion } = useSiteMotion();
  const [location, setLocation] = useState<Location>(defaultLocation);
  const [defaultPoint, setDefaultPoint] = useState<CoordinateLocation | null>(
    null,
  );
  const [defaultError, setDefaultError] = useState(false);
  const [retry, setRetry] = useState(0);
  const { locating, locationError, locate, chooseManually } = useDeviceLocation(
    setLocation,
    "Location detection is unavailable. Choose a city instead.",
  );
  useEffect(() => {
    if (location.kind !== "city") return;
    const controller = new AbortController();
    void resolveDefaultCity(controller.signal).then(
      (point) => {
        if (!controller.signal.aborted) {
          setDefaultPoint(point);
          setDefaultError(false);
        }
      },
      () => {
        if (!controller.signal.aborted) setDefaultError(true);
      },
    );
    return () => controller.abort();
  }, [location, retry]);

  const point = location.kind === "coordinates" ? location : defaultPoint;
  const result = point ? calculateQibla(point) : null;
  const bearing = result?.status === "calculated" ? result.direction : null;

  const distance = point ? distanceToKaaba(point) : null;

  return (
    <ProductShell
      dark={dark}
      motion={motion}
      className="lp-shell qf-shell"
      skipTo="#qf-title"
      header={
        <ProductHeader
          activePath="/qibla-finder"
          dark={dark}
          toggleTheme={toggleTheme}
        />
      }
      footer={<SiteFooter year={year} preferences={<SitePreferences />} />}
    >
      <section className="qf-hero" aria-labelledby="qf-title">
        <Container className="qf-hero-grid">
          <div className="qf-intro">
            <p className="lp-eyebrow">Qibla Finder</p>
            <h1 id="qf-title">
              Find the direction of <em>Qibla</em> with clarity.
            </h1>
            <p>
              Find the calculated direction of the Kaaba in Makkah from your
              location. A simple, independent compass for daily prayer, wherever
              life takes you.
            </p>
            <div className="qf-hero-actions">
              <ButtonLink href="#qibla-compass" className="lp-gold">
                Open compass <Icon name="arrow" />
              </ButtonLink>
              <ButtonLink
                href="#qibla-how"
                className="qf-hero-secondary"
                variant="ghost"
              >
                How it works
              </ButtonLink>
            </div>
          </div>
          <div className="qf-hero-art">
            <Image
              src="/qibla-finder/direction-hero.avif"
              alt="Illustration of the Kaaba in Makkah framed by an Islamic arch"
              width={349}
              height={321}
              sizes="(max-width: 640px) 90vw, 44vw"
              priority
            />
          </div>
        </Container>
      </section>
      <Container className="qf-body">
        <QiblaAbout />
        <section
          id="qibla-compass"
          className="qf-workspace"
          aria-labelledby="qf-compass-title"
        >
          <div className="qf-workspace-copy">
            <p className="lp-eyebrow">Interactive compass</p>
            <h2 id="qf-compass-title">
              <em>Qibla</em> Compass
            </h2>
            <p>
              Find the direction towards the Kaaba from your location using
              native great-circle calculations. The green needle and Kaaba
              marker indicate your Qibla bearing.
            </p>
            <div className="qf-result">
              {!point && !defaultError && (
                <Feedback>Loading default location…</Feedback>
              )}
              {!point && defaultError && (
                <Feedback
                  tone="error"
                  retry={() => {
                    setDefaultError(false);
                    setRetry((value) => value + 1);
                  }}
                >
                  Default location unavailable. Select a city or retry.
                </Feedback>
              )}
              {result?.status === "unavailable" && (
                <Feedback tone="empty">
                  A unique bearing is unavailable at these coordinates.
                </Feedback>
              )}
              <Button
                className="qf-locate"
                variant="primary"
                onClick={locate}
                disabled={locating}
              >
                <Icon name="locate" />{" "}
                {locating ? "Detecting location…" : "Use my current location"}
              </Button>
              <LocationPicker
                location={location}
                onChoose={chooseManually}
                actionLabel="Choose city"
              />
              {locationError && (
                <Feedback tone="error">{locationError}</Feedback>
              )}
              <p className="qf-reference">
                Use the north-up map or select a live pointing mode. For
                physical alignment, use a reliable true-north reference.
              </p>
            </div>
          </div>
          <Compass bearing={bearing} motion={motion} point={point} />
          <div className="qf-metrics">
            <div className="qf-bearing-box" aria-live="polite">
              <span className="qf-icon">
                <Icon name="mosque" />
              </span>
              <div>
                <h3>Qibla direction</h3>
                <strong data-testid="qibla-bearing">
                  {bearing === null ? "—" : bearing.toFixed(1) + "°"}
                </strong>
                <p>Clockwise from true north</p>
              </div>
            </div>

            <div className="qf-metric">
              <span className="qf-icon">
                <Icon name="location" />
              </span>
              <div>
                <h3>Distance to Kaaba</h3>
                <strong>
                  {distance === null
                    ? "—"
                    : Math.round(distance).toLocaleString("en") + " km"}
                </strong>
                <p>Approximate surface distance</p>
              </div>
            </div>
            <div className="qf-location" aria-live="polite">
              <span className="qf-icon">
                <Icon name="location" />
              </span>
              <div>
                <p>Your selected location</p>
                <strong>{locationLabel(location)}</strong>
                {point && (
                  <p className="qf-coordinates">{coordinateLabel(point)}</p>
                )}
                {location.kind === "city" && (
                  <small>Default city · not detected</small>
                )}
              </div>
            </div>
            <div className="qf-metric">
              <span className="qf-icon">
                <Icon name="mosque" />
              </span>
              <div>
                <h3>Kaaba coordinates</h3>
                <strong>{KAABA.latitude.toFixed(4)}° N</strong>
                <strong>{KAABA.longitude.toFixed(4)}° E</strong>
                <p>Reference point in Makkah</p>
              </div>
            </div>
          </div>
        </section>
        <QiblaContent />
      </Container>
    </ProductShell>
  );
}
