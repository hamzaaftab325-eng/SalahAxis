"use client";

import { useId } from "react";
import { Button } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { normalizeHeading, shortestRotation } from "./orientation";
import { NorthUpMap } from "./north-up-map";
import {
  DialFace,
  DialMarkings,
  DialOrnament,
  DialPivot,
  KaabaMedallion,
  dialPaint,
} from "./dial-art";
import type { QiblaPoint } from "@/engines/qibla";
import { useLiveHeading } from "./use-live-heading";

export { shortestRotation } from "./orientation";

function Needle({
  bearing,
  heading,
  id,
}: {
  bearing: number;
  heading: number;
  id: string;
}) {
  // Exact geographic bearing from the first paint. No independent animation.
  return (
    <g
      data-testid="qibla-needle"
      data-bearing={bearing}
      transform={"rotate(" + bearing + " 200 200)"}
    >
      <path
        d="M200 83 218 200 200 312 182 200Z"
        fill="#041b15"
        opacity=".55"
        transform="translate(2 4)"
      />
      <path
        d="M200 83 218 200 200 214 182 200Z"
        fill={dialPaint(id, "gold")}
      />
      <path d="M200 83 200 214 182 200Z" fill="#fff0c7" />
      <path
        d="M200 312 182 200 200 187 218 200Z"
        fill={dialPaint(id, "tail")}
      />
      <g
        transform={"translate(200 83) rotate(" + (heading - bearing) + ")"}
        data-testid="qibla-kaaba-marker"
      >
        <KaabaMedallion id={id} />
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
            <DialFace id={id}>
              <DialOrnament />
            </DialFace>
            <g
              data-testid="qibla-dial-rotation"
              transform={"rotate(" + -heading + " 200 200)"}
            >
              <DialMarkings heading={heading} />
              {sensorActive && bearing !== null && (
                <Needle bearing={bearing} heading={heading} id={id} />
              )}
            </g>
            {sensorActive && bearing !== null && <DialPivot id={id} />}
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
            <span>Qibla direction · true north</span>
            <strong data-testid="qibla-bearing" aria-live="polite">
              {bearing === null ? "—" : bearing.toFixed(1) + "°"}
            </strong>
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
            <Icon name="layers" /> Flat or tilted
          </Button>
          <Button
            variant={live.mode === "forward" ? "primary" : "subtle"}
            aria-pressed={live.mode === "forward"}
            onClick={() => live.chooseMode("forward")}
          >
            <Icon name="compass" /> Point phone forward
          </Button>
        </div>
        <p className="qf-mode-note">
          {live.mode === "top"
            ? "Point the top edge toward Qibla. Hold the screen flat or comfortably tilted."
            : "Hold the phone upright, screen toward you, and point the back camera forward. No camera access needed."}
        </p>
        {!sensorActive && !stabilizing && (
          <p className="qf-mode-note">
            Find true north independently. This static map does not rotate with
            your phone.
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
