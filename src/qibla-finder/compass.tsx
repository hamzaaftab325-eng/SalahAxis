"use client";

import { useId } from "react";
import { Button } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { normalizeHeading, shortestRotation } from "./orientation";
import { NorthUpMap } from "./north-up-map";
import type { QiblaPoint } from "@/engines/qibla";
import { useLiveHeading } from "./use-live-heading";

export { shortestRotation } from "./orientation";

function Needle({
  bearing,
  green,
  tail,
}: {
  bearing: number;
  green: string;
  tail: string;
}) {
  // Keep the geographic bearing exact from the first paint. Device heading
  // smoothing belongs to the sensor hook, not a second needle animation.
  return (
    <g
      data-testid="qibla-needle"
      data-bearing={bearing}
      transform={"rotate(" + bearing + " 200 200)"}
    >
      <path
        d="M200 79 219 200 200 214 181 200Z"
        fill="#123e31"
        opacity=".12"
        transform="translate(2 4)"
      />
      <path d="M200 79 220 200 200 214 180 200Z" fill={green} />
      <path d="M200 79 200 214 180 200Z" fill="#e4c779" />
      <path d="M200 311 180 200 200 187 220 200Z" fill={tail} />
      <g transform="translate(200 68)" data-testid="qibla-kaaba-marker">
        <circle r="22" fill="#fffaf0" stroke="#bd9552" strokeWidth="2" />
        <path d="M-12-7 0-13 12-7 12 8 0 14-12 8Z" fill="#222724" />
        <path d="M0-1 12-7 12 8 0 14Z" fill="#111715" />
        <path
          d="M-12-3 0 3 12-3"
          stroke="#cfa34f"
          strokeWidth="3"
          fill="none"
        />
      </g>
    </g>
  );
}

export function Compass({
  bearing,
  motion,
  point,
}: {
  bearing: number | null;
  motion: boolean;
  point: QiblaPoint | null;
}) {
  const id = useId();
  const live = useLiveHeading(motion);
  const sensorActive = live.enabled && live.heading !== null;
  const heading = live.heading ?? 0;
  const stabilizing = live.enabled && live.status === "stabilizing";
  const face = id + "-face";
  const green = id + "-green";
  const tail = id + "-tail";
  const rim = id + "-rim";
  const paint = (name: string) => "url(#" + name + ")";
  const relative = bearing === null ? null : shortestRotation(heading, bearing);
  const aligned =
    live.calibrated && relative !== null && Math.abs(relative) <= 5;
  const statusText = {
    off: "North-up map. Enable live compass on a supported device.",
    requesting: "Requesting motion permission…",
    waiting: "Waiting for a usable device heading.",
    stabilizing: "Checking sensor heading. Hold the phone steady.",
    live: live.calibrated
      ? "User-calibrated heading — estimate only."
      : "Live sensor heading · north reference unverified.",
    unavailable:
      "No usable heading received. This device or browser may not support a compass. The map stays north-up.",
    denied:
      "Motion permission was denied. Use the north-up map or change browser permissions.",
    paused:
      "Selected direction unavailable. Calibration cleared. Lower the top edge or choose Point phone forward when upright.",
  }[live.status];

  return (
    <div className="qf-instrument">
      <div className="qf-dial-panel">
        {sensorActive || stabilizing ? (
          <svg
            className="qf-dial"
            data-live={sensorActive}
            data-testid="qibla-live-dial"
            data-screen-angle={
              !sensorActive || bearing === null
                ? undefined
                : normalizeHeading(bearing - heading)
            }
            viewBox="0 0 400 400"
            role="img"
            aria-label={
              bearing === null
                ? "Compass awaiting a calculated bearing"
                : "Calculated Qibla bearing " +
                  bearing.toFixed(1) +
                  " degrees clockwise from true north"
            }
          >
            <defs>
              <radialGradient id={face}>
                <stop stopColor="#1a5642" />
                <stop offset="1" stopColor="#082c24" />
              </radialGradient>
              <linearGradient id={green} x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#fff1bb" />
                <stop offset="1" stopColor="#b7893e" />
              </linearGradient>
              <linearGradient id={tail} x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#fff9e8" />
                <stop offset="1" stopColor="#b9c7b7" />
              </linearGradient>
              <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#fff0bd" />
                <stop offset=".35" stopColor="#b58a40" />
                <stop offset=".65" stopColor="#f3d38a" />
                <stop offset="1" stopColor="#75521e" />
              </linearGradient>
            </defs>
            <circle
              cx="200"
              cy="200"
              r="191"
              fill={paint(rim)}
              stroke="#9f7735"
              strokeWidth="2"
            />
            <circle
              cx="200"
              cy="200"
              r="181"
              fill={paint(face)}
              stroke="#f3d18b"
              strokeWidth="3"
            />
            <circle
              cx="200"
              cy="200"
              r="118"
              fill="none"
              stroke="#c6a768"
              opacity=".6"
            />
            <g fill="none" stroke="#c6a768" opacity=".36">
              {Array.from({ length: 4 }, (_, index) => (
                <rect
                  key={index}
                  x="143"
                  y="143"
                  width="114"
                  height="114"
                  rx="4"
                  transform={"rotate(" + index * 22.5 + " 200 200)"}
                />
              ))}
            </g>
            <g
              data-testid="qibla-dial-rotation"
              transform={"rotate(" + -heading + " 200 200)"}
            >
              {Array.from({ length: 36 }, (_, index) => (
                <path
                  key={index}
                  d={index % 9 === 0 ? "M200 26v13" : "M200 30v6"}
                  transform={"rotate(" + index * 10 + " 200 200)"}
                  stroke="#edcf87"
                  strokeWidth={index % 9 === 0 ? 2.5 : 1.2}
                  strokeLinecap="round"
                />
              ))}
              {[
                { angle: 0, label: "N" },
                { angle: 90, label: "E" },
                { angle: 180, label: "S" },
                { angle: 270, label: "W" },
              ].map(({ angle, label }) => {
                const x = 200 + Math.sin((angle * Math.PI) / 180) * 144;
                const y = 200 - Math.cos((angle * Math.PI) / 180) * 144;
                return (
                  <text
                    key={label}
                    className="qf-dial-labels"
                    x={x}
                    y={y}
                    dominantBaseline="central"
                    textAnchor="middle"
                    fill="#fff4db"
                    transform={"rotate(" + heading + " " + x + " " + y + ")"}
                  >
                    {label}
                  </text>
                );
              })}
              {sensorActive && bearing !== null && (
                <Needle
                  bearing={bearing}
                  green={paint(green)}
                  tail={paint(tail)}
                />
              )}
            </g>
            <circle
              cx="200"
              cy="200"
              r="23"
              fill="#fffaf0"
              stroke="#ddd6c6"
              strokeWidth="2"
            />
            <path
              d="M200 185a11 11 0 0 0-11 11c0 8 11 17 11 17s11-9 11-17a11 11 0 0 0-11-11Z"
              fill="#0e513e"
            />
            <circle cx="200" cy="196" r="4" fill="#fffaf0" />
          </svg>
        ) : (
          <NorthUpMap point={point} bearing={bearing} />
        )}
        <div className="qf-center-reading">
          <svg viewBox="0 0 32 32" aria-hidden="true" className="qf-kaaba-icon">
            <path d="M3 8 16 2 29 8 29 23 16 30 3 23Z" fill="#222724" />
            <path d="M16 15 29 8 29 23 16 30Z" fill="#111715" />
            <path
              d="M3 12 16 19 29 12"
              stroke="#cfa34f"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          <div>
            <span>Qibla direction</span>
            <strong>{bearing === null ? "—" : bearing.toFixed(1) + "°"}</strong>
          </div>
        </div>
        <p className="qf-dial-caption">
          {sensorActive && live.heading !== null
            ? "Device heading: " + (Math.round(live.heading) % 360) + "°"
            : stabilizing
              ? "Checking heading · needle paused"
              : "North-up map · not a live compass"}
        </p>
      </div>
      <div className="qf-control-panel">
        <div
          className="qf-heading-modes"
          role="group"
          aria-label="Phone pointing mode"
        >
          <Button
            variant={live.mode === "top" ? "primary" : "subtle"}
            aria-pressed={live.mode === "top"}
            onClick={() => live.chooseMode("top")}
          >
            Flat or tilted
          </Button>
          <Button
            variant={live.mode === "forward" ? "primary" : "subtle"}
            aria-pressed={live.mode === "forward"}
            onClick={() => live.chooseMode("forward")}
          >
            Point phone forward
          </Button>
        </div>
        <p className="qf-mode-note">
          {live.mode === "top"
            ? "Point the top edge toward Qibla. Hold the screen flat or comfortably tilted."
            : "Hold the phone upright, screen toward you, and point the back camera forward. No camera access needed."}
        </p>
        {!sensorActive && !stabilizing && (
          <p className="qf-mode-note">
            The arrow shows the geographic bearing from your selected location.
            Use a known true-north reference to orient yourself.
          </p>
        )}
        <Button
          className="qf-live-button"
          variant="primary"
          disabled={live.status === "requesting"}
          onClick={() => {
            if (live.enabled) {
              live.stop();
            } else {
              void live.start();
            }
          }}
        >
          <Icon name="compass" />{" "}
          {live.enabled ? "Stop live compass" : "Enable live compass"}
        </Button>
        <p
          className="qf-sensor-status"
          role="status"
          data-testid="qibla-sensor-status"
        >
          {statusText}
        </p>
        <details className="qf-rotate qf-diagnostics">
          <summary>Sensor diagnostics</summary>
          <p>
            Enable live compass and rotate in the selected pointing mode. These
            readings stay in your browser. A relative reading is not a verified
            north heading.
          </p>
          <dl data-testid="qibla-diagnostics">
            <dt>Pointing mode</dt>
            <dd>{live.mode === "top" ? "Top edge" : "Rear camera"}</dd>
            <dt>Sensor status</dt>
            <dd>{live.status}</dd>
            <dt>Events received</dt>
            <dd>{live.diagnostic?.count ?? 0}</dd>
            <dt>Accepted samples</dt>
            <dd>{live.diagnostic?.accepted ?? 0}</dd>
            <dt>Latest event</dt>
            <dd>{live.diagnostic?.eventType ?? "None"}</dd>
            <dt>Alpha / beta / gamma</dt>
            <dd>
              {[
                live.diagnostic?.alpha,
                live.diagnostic?.beta,
                live.diagnostic?.gamma,
              ]
                .map((angle) =>
                  typeof angle === "number" && Number.isFinite(angle)
                    ? angle.toFixed(1) + "°"
                    : "Unavailable",
                )
                .join(" / ")}
            </dd>
            <dt>Absolute orientation</dt>
            <dd>
              {live.diagnostic
                ? live.diagnostic.absolute
                  ? "Yes"
                  : "No"
                : "Unknown"}
            </dd>
            <dt>WebKit heading / accuracy</dt>
            <dd>
              {[live.diagnostic?.webkit, live.diagnostic?.accuracy]
                .map((angle) =>
                  typeof angle === "number" && Number.isFinite(angle)
                    ? angle.toFixed(1) + "°"
                    : "Unavailable",
                )
                .join(" / ")}
            </dd>
            <dt>Screen orientation</dt>
            <dd>
              {live.diagnostic ? live.diagnostic.screenAngle + "°" : "Unknown"}
            </dd>
            <dt>Latest sample decision</dt>
            <dd>{live.diagnostic?.reason ?? "No sensor event received"}</dd>
          </dl>
        </details>
        {live.enabled && live.sample && (
          <details className="qf-calibration">
            <summary>Calibrate to true north</summary>
            <p>
              Stay away from metal. Use an independent, reliable true-north
              reference to point the selected axis north before confirming. This
              does not certify sensor accuracy.
            </p>
            <Button onClick={live.calibrate}>Confirm true north</Button>
            {live.calibrated && (
              <Button variant="ghost" onClick={live.clearCalibration}>
                Clear calibration
              </Button>
            )}
          </details>
        )}
        {live.calibrated && relative !== null && (
          <p
            className="qf-alignment"
            data-aligned={aligned}
            data-testid="qibla-alignment"
          >
            {aligned
              ? "Approximately aligned"
              : (relative > 0 ? "Turn right " : "Turn left ") +
                Math.round(Math.abs(relative)) +
                "°"}{" "}
            · estimated
          </p>
        )}
      </div>
    </div>
  );
}
