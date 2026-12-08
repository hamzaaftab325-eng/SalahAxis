import { memo, useId, useMemo } from "react";
import { KAABA, type QiblaPoint } from "@/engines/qibla";
import {
  DialFace,
  DialMarkings,
  DialPivot,
  KaabaMedallion,
  dialPaint,
} from "./dial-art";

const radians = Math.PI / 180;
const mapRadius = 108;

/** Spherical azimuthal equidistant map centred on the selected coordinates.
 * Distances and directions from its centre are preserved. No external tiles.
 */
export function projectFrom(origin: QiblaPoint, point: QiblaPoint) {
  const a = origin.latitude * radians;
  const b = point.latitude * radians;
  const delta = (point.longitude - origin.longitude) * radians;
  const east = Math.cos(b) * Math.sin(delta);
  const north =
    Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(delta);
  const up =
    Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(delta);
  const horizontal = Math.hypot(east, north);
  const distance = Math.atan2(horizontal, up);
  if (horizontal < 1e-12) return distance < 1e-12 ? { x: 0, y: 0 } : null;
  return {
    x: (east / horizontal) * distance,
    y: (-north / horizontal) * distance,
  };
}

function gridPaths(origin: QiblaPoint, range: number) {
  const step = range < 0.6 ? 10 : 30;
  const scale = mapRadius / range;
  function line(points: QiblaPoint[]) {
    let previous: { x: number; y: number } | null = null;
    return points
      .map((point) => {
        const p = projectFrom(origin, point);
        if (!p) {
          previous = null;
          return "";
        }
        const x = 200 + p.x * scale;
        const y = 200 + p.y * scale;
        const join =
          previous && Math.hypot(x - previous.x, y - previous.y) < 100;
        previous = { x, y };
        return (join ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
      })
      .join("");
  }
  const paths: string[] = [];
  for (let latitude = -90 + step; latitude < 90; latitude += step)
    paths.push(
      line(
        Array.from({ length: 181 }, (_, i) => ({
          latitude,
          longitude: -180 + i * 2,
        })),
      ),
    );
  for (let longitude = -180; longitude < 180; longitude += step)
    paths.push(
      line(
        Array.from({ length: 91 }, (_, i) => ({
          latitude: -90 + i * 2,
          longitude,
        })),
      ),
    );
  return paths;
}

export const NorthUpMap = memo(function NorthUpMap({
  point,
  bearing,
}: {
  point: QiblaPoint | null;
  bearing: number | null;
}) {
  const id = useId();
  const map = useMemo(() => {
    if (!point) return null;
    const target = projectFrom(point, KAABA);
    const distance = target ? Math.hypot(target.x, target.y) : Math.PI;
    const range = Math.min(Math.PI, Math.max(0.04, distance * 1.35));
    return {
      paths: gridPaths(point, range),
      target: target
        ? {
            x: 200 + (target.x / range) * mapRadius,
            y: 200 + (target.y / range) * mapRadius,
          }
        : null,
    };
  }, [point]);
  return (
    <svg
      className="qf-dial qf-north-map"
      data-testid="qibla-north-map"
      viewBox="0 0 400 400"
      role="img"
      aria-label={
        bearing === null
          ? "North-up geographic map awaiting a calculated bearing"
          : "North-up geographic map, Qibla " + bearing.toFixed(1) + " degrees"
      }
    >
      <defs>
        <clipPath id={id + "-map"}>
          <circle cx="200" cy="200" r={mapRadius} />
        </clipPath>
      </defs>
      <DialFace id={id}>
        <circle
          cx="200"
          cy="200"
          r={mapRadius}
          fill="#124936"
          stroke="#9db59a"
          strokeOpacity=".35"
        />
        <g
          clipPath={dialPaint(id, "map")}
          fill="none"
          stroke="#b2c7a4"
          strokeOpacity=".32"
        >
          {map?.paths.map((path, index) => (
            <path key={index} d={path} />
          ))}
        </g>
        <g
          stroke="#d1b77b"
          fill="none"
          strokeOpacity=".45"
          strokeDasharray="3 5"
        >
          <path d="M200 92V308M92 200H308" />
          <circle cx="200" cy="200" r={mapRadius / 2} />
        </g>
      </DialFace>
      <DialMarkings heading={0} />
      {bearing !== null && map?.target && (
        <>
          <g
            data-testid="qibla-map-arrow"
            data-bearing={bearing}
            transform={"rotate(" + bearing + " 200 200)"}
          >
            <path
              d="M200 80 216 200 200 210 184 200Z"
              fill={dialPaint(id, "gold")}
            />
            <path d="M200 80 200 210 184 200Z" fill="#fff0c7" />
          </g>
          <g
            transform={
              "translate(" + map.target.x + " " + map.target.y + ") scale(.67)"
            }
            data-testid="qibla-map-kaaba-marker"
          >
            <KaabaMedallion id={id} />
          </g>
        </>
      )}
      {point && <DialPivot id={id} />}
    </svg>
  );
});
