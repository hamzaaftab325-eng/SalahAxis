"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { calculateQibla } from "@/engines/qibla";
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
import { Button } from "@/design/components";
import { Container, Surface } from "@/design/layouts";
import { Feedback } from "@/design/site-primitives";
import { Icon } from "@/design/product-icons";
import { Compass } from "./compass";
import {
  coordinateLabel,
  resolveDefaultCity,
  type CoordinateLocation,
} from "./location";
import { QiblaContent } from "./content";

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
      <Container>
        <section className="qf-hero" aria-labelledby="qf-title">
          <div className="qf-intro">
            <p className="lp-eyebrow">Qibla Finder</p>
            <h1 id="qf-title">
              Find the direction of the <em>Qibla.</em>
            </h1>
            <p>
              Find the calculated direction of the Kaaba in Makkah from your
              location, wherever life takes you.
            </p>
            <ul className="qf-benefits">
              <li>
                <span className="qf-icon">
                  <Icon name="locate" />
                </span>
                <div>
                  <strong>Native and transparent</strong>
                  <p>Independent geographic calculations.</p>
                </div>
              </li>
              <li>
                <span className="qf-icon">
                  <Icon name="compass" />
                </span>
                <div>
                  <strong>True-north guidance</strong>
                  <p>Clear angles and a responsive instrument.</p>
                </div>
              </li>
              <li>
                <span className="qf-icon">
                  <Icon name="location" />
                </span>
                <div>
                  <strong>Across the world</strong>
                  <p>Use your coordinates or choose a city.</p>
                </div>
              </li>
            </ul>
          </div>
          <Compass bearing={bearing} motion={motion} />
          <Surface variant="product" className="qf-result">
            <div className="qf-bearing-box" aria-live="polite">
              <span className="qf-icon">
                <Icon name="mosque" />
              </span>
              <div>
                <h2>Qibla direction</h2>
                <strong data-testid="qibla-bearing">
                  {bearing === null ? "—" : bearing.toFixed(1) + "°"}
                </strong>
                <p>Clockwise from true north</p>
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
            {locationError && <Feedback tone="error">{locationError}</Feedback>}
            <p className="qf-reference">
              Calculated bearing, not a live magnetic compass. Align the top of
              the diagram with true north.
            </p>
          </Surface>
          <div className="qf-hero-art" aria-hidden="true">
            <Image
              src="/qibla-finder/kaaba.avif"
              alt=""
              width={320}
              height={378}
              sizes="(max-width: 900px) 1px, 24vw"
              priority
            />
          </div>
        </section>
        <QiblaContent />
      </Container>
    </ProductShell>
  );
}
