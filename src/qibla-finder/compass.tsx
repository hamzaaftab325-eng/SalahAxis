"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button, Field, Slider } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { normalizeHeading, shortestRotation } from "./orientation";
import { useLiveHeading } from "./use-live-heading";
import type { PointerEvent } from "react";

export { shortestRotation } from "./orientation";

function Needle({
  bearing,
  motion,
  green,
  tail,
}: {
  bearing: number;
  motion: boolean;
  green: string;
  tail: string;
}) {
  const ref = useRef<SVGGElement>(null);
  const previous = useRef(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const setAngle = (angle: number) => {
      previous.current = angle;
      element.setAttribute("transform", "rotate(" + angle + " 200 200)");
    };
    const finish = () => {
      cancelAnimationFrame(frame);
      setAngle(bearing);
    };
    const from = previous.current;
    const delta = shortestRotation(from, bearing);
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / 650));
      setAngle(from + delta * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(step);
      else finish();
    };
    if (!motion || preference.matches || Math.abs(delta) < 0.01) finish();
    else {
      setAngle(from);
      frame = requestAnimationFrame(step);
    }
    const reduce = () => {
      if (preference.matches) finish();
    };
    preference.addEventListener("change", reduce);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", reduce);
    };
  }, [bearing, motion]);

  return (
    <g
      ref={ref}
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
      <path d="M200 79 200 214 180 200Z" fill="#31856b" />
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
}: {
  bearing: number | null;
  motion: boolean;
}) {
  const id = useId();
  const [manualHeading, setManualHeading] = useState(0);
  const live = useLiveHeading(motion);
  const sensorActive = live.enabled && live.heading !== null;
  const heading = live.heading ?? manualHeading;
  const drag = useRef<{
    pointer: number;
    angle: number;
    heading: number;
    centerX: number;
    centerY: number;
  } | null>(null);
  const face = id + "-face";
  const green = id + "-green";
  const tail = id + "-tail";
  const paint = (name: string) => "url(#" + name + ")";
  const relative = bearing === null ? null : shortestRotation(heading, bearing);
  const aligned =
    live.calibrated && relative !== null && Math.abs(relative) <= 5;
  function pointerAngle(
    event: PointerEvent<SVGSVGElement>,
    centerX: number,
    centerY: number,
  ) {
    return (
      (Math.atan2(event.clientX - centerX, -(event.clientY - centerY)) * 180) /
      Math.PI
    );
  }
  function begin(event: PointerEvent<SVGSVGElement>) {
    if (sensorActive || event.button !== 0) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    // Switching out of live mode can move the card. Keep this gesture
    // anchored to the original center until the pointer is released.
    drag.current = {
      pointer: event.pointerId,
      angle: pointerAngle(event, centerX, centerY),
      heading: manualHeading,
      centerX,
      centerY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (live.enabled) live.stop();
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId || sensorActive) return;
    const angle = pointerAngle(event, start.centerX, start.centerY);
    setManualHeading(
      Math.round(
        normalizeHeading(start.heading - shortestRotation(start.angle, angle)),
      ) % 360,
    );
  }
  const statusText = {
    off: "North-up or manual view. Enable live compass on a supported device.",
    requesting: "Requesting motion permission…",
    waiting: "Waiting for a usable device heading. Keep the screen flat.",
    live: live.calibrated
      ? "User-calibrated heading — estimate only."
      : "Live sensor heading · north reference unverified.",
    unavailable:
      "No usable heading received. This device or browser may not support a compass. Drag the dial or use manual rotation.",
    denied:
      "Motion permission was denied. Use manual rotation or change browser permissions.",
    paused:
      "Keep the screen face-up and in its natural orientation. Calibration cleared. Manual rotation is available.",
  }[live.status];

  return (
    <div className="qf-instrument">
      <svg
        className="qf-dial"
        data-live={sensorActive}
        viewBox="0 0 400 400"
        role="img"
        aria-label={
          bearing === null
            ? "Compass awaiting a calculated bearing"
            : "Calculated Qibla bearing " +
              bearing.toFixed(1) +
              " degrees clockwise from true north"
        }
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <defs>
          <radialGradient id={face}>
            <stop stopColor="#fffdfa" />
            <stop offset="1" stopColor="#f4f0e7" />
          </radialGradient>
          <linearGradient id={green} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#207a61" />
            <stop offset="1" stopColor="#063d31" />
          </linearGradient>
          <linearGradient id={tail} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#e0e6e0" />
            <stop offset="1" stopColor="#aebdb2" />
          </linearGradient>
        </defs>
        <circle
          cx="200"
          cy="200"
          r="191"
          fill="#fffdf8"
          stroke="#e3ded3"
          strokeWidth="2"
        />
        <circle
          cx="200"
          cy="200"
          r="181"
          fill={paint(face)}
          stroke="#c6cec4"
          strokeWidth="3"
        />
        <circle cx="200" cy="200" r="118" fill="none" stroke="#dedfd6" />
        <g
          data-testid="qibla-dial-rotation"
          transform={"rotate(" + -heading + " 200 200)"}
        >
          {Array.from({ length: 36 }, (_, index) => (
            <path
              key={index}
              d={index % 9 === 0 ? "M200 26v13" : "M200 30v6"}
              transform={"rotate(" + index * 10 + " 200 200)"}
              stroke="#637569"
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
                fill="#123e31"
                transform={"rotate(" + heading + " " + x + " " + y + ")"}
              >
                {label}
              </text>
            );
          })}
          {bearing !== null && (
            <Needle
              bearing={bearing}
              motion={motion}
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
        {live.enabled
          ? live.heading === null
            ? "North-up fallback"
            : "Device heading: " + (Math.round(live.heading) % 360) + "°"
          : manualHeading === 0
            ? "True north at the top"
            : "Manual view rotation: " + manualHeading + "°"}
      </p>
      <Button
        className="qf-live-button"
        variant="primary"
        disabled={live.status === "requesting"}
        onClick={() => {
          if (live.enabled) {
            live.stop();
            setManualHeading(0);
          } else {
            setManualHeading(0);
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
          Enable live compass and rotate your device while keeping it flat.
          These readings stay in your browser. A relative reading is not a
          verified north heading.
        </p>
        <dl data-testid="qibla-diagnostics">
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
            {[
              live.diagnostic?.webkit,
              live.diagnostic?.accuracy,
            ]
              .map((angle) =>
                typeof angle === "number" && Number.isFinite(angle)
                  ? angle.toFixed(1) + "°"
                  : "Unavailable",
              )
              .join(" / ")}
          </dd>
          <dt>Screen orientation</dt>
          <dd>
            {live.diagnostic
              ? live.diagnostic.screenAngle + "°"
              : "Unknown"}
          </dd>
          <dt>Latest sample decision</dt>
          <dd>{live.diagnostic?.reason ?? "No sensor event received"}</dd>
        </dl>
      </details>
      {live.enabled && live.sample && (
        <details className="qf-calibration">
          <summary>Calibrate to true north</summary>
          <p>
            Keep your device flat and away from metal. Use an independent,
            reliable true-north reference to point the top of your device north
            before confirming. This does not certify sensor accuracy.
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
      {live.enabled && !sensorActive && (
        <Button className="qf-manual-button" onClick={() => live.stop()}>
          Use manual compass instead
        </Button>
      )}
      <details className="qf-rotate">
        <summary>Rotate compass view</summary>
        <Field
          id="qf-heading"
          label="Illustrative rotation (not device heading)"
        >
          <Slider
            id="qf-heading"
            min={0}
            max={359}
            value={manualHeading}
            disabled={sensorActive}
            onChange={(event) => {
              if (live.enabled) live.stop();
              setManualHeading(Number(event.target.value));
            }}
          />
        </Field>
        <Button
          variant="ghost"
          onClick={() => {
            live.stop();
            setManualHeading(0);
          }}
        >
          Reset north
        </Button>
        <p>
          Drag the dial with a mouse or finger, or use the slider. Manual
          rotation is not a sensor reading.
        </p>
      </details>
    </div>
  );
}
