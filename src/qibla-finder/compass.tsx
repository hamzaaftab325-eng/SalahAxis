"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button, Field, Slider } from "@/design/components";

export function shortestRotation(from: number, to: number) {
  return ((((to - from + 540) % 360) + 360) % 360) - 180;
}

function Needle({
  bearing,
  motion,
  metal,
  ivory,
}: {
  bearing: number;
  motion: boolean;
  metal: string;
  ivory: string;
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
        d="M200 64 220 201 200 228 180 201Z"
        fill="#0b1c15"
        opacity=".65"
        transform="translate(2 5)"
      />
      <path
        d="M200 64 219 200 200 218 181 200Z"
        fill={metal}
        stroke="#f7d99b"
        strokeWidth="1.2"
      />
      <path d="M200 64 200 218 181 200Z" fill="#ffe6a8" opacity=".76" />
      <path
        d="M200 329 181 200 200 182 219 200Z"
        fill={ivory}
        stroke="#d9c499"
      />
      <path d="M200 329 200 182 219 200Z" fill="#ac9b77" />
      <g transform="translate(200 59)">
        <path
          d="M0-22 21-11 21 12 0 23-21 12-21-11Z"
          fill="#f9dc9c"
          stroke="#9b6a24"
          strokeWidth="2"
        />
        <path d="M-13-7 0-13 13-7 13 9 0 15-13 9Z" fill="#102b24" />
        <path d="M-13-3 0 3 13-3M0 3v12" stroke="#c9a352" strokeWidth="2" />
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
  const [heading, setHeading] = useState(0);
  const gold = id + "-gold";
  const green = id + "-green";
  const silver = id + "-ivory";
  const rim = id + "-rim";
  const paint = (name: string) => "url(#" + name + ")";
  return (
    <div className="qf-instrument">
      <svg
        className="qf-dial"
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
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#fff2bb" />
            <stop offset=".26" stopColor="#c39341" />
            <stop offset=".48" stopColor="#fbe2a0" />
            <stop offset=".75" stopColor="#93601d" />
            <stop offset="1" stopColor="#e1bd6a" />
          </linearGradient>
          <linearGradient id={rim} x1="0" y1="0" x2=".25" y2="1">
            <stop stopColor="#8a5c20" />
            <stop offset=".5" stopColor="#e8c57b" />
            <stop offset="1" stopColor="#57380d" />
          </linearGradient>
          <radialGradient id={green} cx=".35" cy=".28" r=".85">
            <stop stopColor="#23694f" />
            <stop offset=".65" stopColor="#093a2b" />
            <stop offset="1" stopColor="#031d18" />
          </radialGradient>
          <linearGradient id={silver} x2="1" y2="1">
            <stop stopColor="#fffaf0" />
            <stop offset="1" stopColor="#b3a283" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="192" fill={paint(rim)} />
        <circle cx="200" cy="200" r="188" fill={paint(gold)} stroke="#80521a" />
        <circle
          cx="200"
          cy="200"
          r="178"
          fill="none"
          stroke="#ffefc3"
          strokeWidth="2"
        />
        <circle
          cx="200"
          cy="200"
          r="173"
          fill={paint(green)}
          stroke="#3f2a10"
          strokeWidth="4"
        />
        <circle
          cx="200"
          cy="200"
          r="163"
          fill="none"
          stroke="#d7b36a"
          strokeWidth="1"
        />
        <g transform={"rotate(" + -heading + " 200 200)"}>
          {Array.from({ length: 72 }, (_, index) => (
            <path
              key={index}
              d={index % 6 === 0 ? "M200 39v14" : "M200 39v6"}
              transform={"rotate(" + index * 5 + " 200 200)"}
              stroke="#efce89"
              strokeWidth={index % 6 === 0 ? 2.3 : 1}
            />
          ))}
          <g fill="none" stroke="#d0b675" opacity=".18">
            <circle cx="200" cy="200" r="98" />
            <circle cx="200" cy="200" r="84" />
            {Array.from({ length: 8 }, (_, index) => (
              <path
                key={index}
                d="M200 105 231 169 295 200 231 231 200 295 169 231 105 200 169 169Z"
                transform={"rotate(" + index * 11.25 + " 200 200)"}
              />
            ))}
          </g>
          <g className="qf-dial-labels" textAnchor="middle" fill="#fff2d0">
            <text x="200" y="78">
              N
            </text>
            <text x="332" y="209">
              E
            </text>
            <text x="200" y="339">
              S
            </text>
            <text x="68" y="209">
              W
            </text>
          </g>
          <g className="qf-degree-labels" textAnchor="middle" fill="#f8dfaa">
            {[30, 60, 120, 150, 210, 240, 300, 330].map((angle) => (
              <text
                key={angle}
                x={200 + Math.sin((angle * Math.PI) / 180) * 132}
                y={205 - Math.cos((angle * Math.PI) / 180) * 132}
              >
                {angle}°
              </text>
            ))}
          </g>
          {bearing !== null && (
            <Needle
              bearing={bearing}
              motion={motion}
              metal={paint(gold)}
              ivory={paint(silver)}
            />
          )}
        </g>
        <circle cx="200" cy="200" r="15" fill={paint(gold)} stroke="#ffedba" />
        <circle cx="200" cy="200" r="10" fill={paint(green)} stroke="#d4b46c" />
        <path
          d="M70 117A155 155 0 0 1 247 52"
          fill="none"
          stroke="#fff7db"
          strokeOpacity=".14"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      <p className="qf-dial-caption">
        {heading === 0
          ? "True north at the top"
          : "Manual view rotation: " + heading + "°"}
      </p>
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
            value={heading}
            onChange={(event) => setHeading(Number(event.target.value))}
          />
        </Field>
        <Button variant="ghost" onClick={() => setHeading(0)}>
          Reset north
        </Button>
      </details>
    </div>
  );
}
