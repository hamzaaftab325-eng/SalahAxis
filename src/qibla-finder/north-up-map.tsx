import { memo, useId, useMemo } from "react";
import { KAABA, type QiblaPoint } from "@/engines/qibla";

const radians = Math.PI / 180;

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
  const scale = 158 / range;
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
            x: 200 + (target.x / range) * 158,
            y: 200 + (target.y / range) * 158,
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
          <circle cx="200" cy="200" r="158" />
        </clipPath>
      </defs>
      <rect x="9" y="9" width="382" height="382" rx="24" fill="#f6f4eb" />
      <circle cx="200" cy="200" r="158" fill="#eef1e8" stroke="#bdc9bc" />
      <g clipPath={"url(#" + id + "-map)"} fill="none" stroke="#c0cbbd">
        {map?.paths.map((path, index) => (
          <path key={index} d={path} />
        ))}
      </g>
      <g stroke="#7d9082" fill="none" strokeDasharray="4 7">
        <path d="M200 42V358M42 200H358" />
        <circle cx="200" cy="200" r="79" />
      </g>
      <g fill="#123e31" textAnchor="middle" fontSize="17" fontWeight="700">
        <text x="200" y="32">
          N
        </text>
        <text x="373" y="206">
          E
        </text>
        <text x="200" y="378">
          S
        </text>
        <text x="27" y="206">
          W
        </text>
      </g>
      {bearing !== null && map?.target && (
        <>
          <g
            data-testid="qibla-map-arrow"
            data-bearing={bearing}
            transform={"rotate(" + bearing + " 200 200)"}
          >
            <path
              d="M200 200V102M186 123 200 102 214 123"
              fill="none"
              stroke="#0e513e"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <circle
            cx={map.target.x}
            cy={map.target.y}
            r="10"
            fill="#fffaf0"
            stroke="#b58b45"
            strokeWidth="2"
          />
          <rect
            x={map.target.x - 4}
            y={map.target.y - 4}
            width="8"
            height="8"
            rx="1"
            fill="#153c31"
          />
        </>
      )}
      {point && (
        <circle
          cx="200"
          cy="200"
          r="8"
          fill="#0e513e"
          stroke="#fffaf0"
          strokeWidth="3"
        />
      )}
      <text x="200" y="393" textAnchor="middle" fontSize="12" fill="#47564e">
        Geographic grid · centre: selected location
      </text>
    </svg>
  );
});
