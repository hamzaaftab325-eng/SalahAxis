import type { ReactNode } from "react";

export function dialPaint(id: string, name: string) {
  return "url(#" + id + "-" + name + ")";
}

/** Shared vector instrument. All measurement layers use the same 400-unit
 * coordinate space and the same centre; no raster needle or perspective warp.
 */
export function DialFace({
  id,
  children,
}: {
  id: string;
  children?: ReactNode;
}) {
  const paint = (name: string) => dialPaint(id, name);
  return (
    <>
      <defs>
        <linearGradient id={id + "-metal"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8a5724" />
          <stop offset=".16" stopColor="#fff1b9" />
          <stop offset=".33" stopColor="#b17a33" />
          <stop offset=".49" stopColor="#f8db93" />
          <stop offset=".68" stopColor="#956025" />
          <stop offset=".85" stopColor="#f8df9e" />
          <stop offset="1" stopColor="#6b451d" />
        </linearGradient>
        <radialGradient id={id + "-ivory"} cx=".35" cy=".25" r=".82">
          <stop stopColor="#fff5dc" />
          <stop offset=".65" stopColor="#e7d4ac" />
          <stop offset="1" stopColor="#b9a27b" />
        </radialGradient>
        <radialGradient id={id + "-face"} cx=".35" cy=".28" r=".8">
          <stop stopColor="#21604a" />
          <stop offset=".56" stopColor="#0b3d30" />
          <stop offset="1" stopColor="#05251e" />
        </radialGradient>
        <linearGradient id={id + "-gold"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff7d8" />
          <stop offset=".4" stopColor="#f8d382" />
          <stop offset="1" stopColor="#b17b2d" />
        </linearGradient>
        <linearGradient id={id + "-tail"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fffaf0" />
          <stop offset="1" stopColor="#a49d87" />
        </linearGradient>
        <pattern
          id={id + "-engraving"}
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M11 0 22 11 11 22 0 11ZM0 0 22 22M22 0 0 22"
            fill="none"
            stroke="#d4a64f"
            strokeWidth=".65"
          />
        </pattern>
        <clipPath id={id + "-face-clip"}>
          <circle cx="200" cy="200" r="153" />
        </clipPath>
      </defs>
      <g aria-hidden="true">
        <circle cx="200" cy="207" r="188" fill="#041e19" />
        <circle
          cx="200"
          cy="207"
          r="187"
          fill={paint("engraving")}
          stroke="#9c7136"
          strokeWidth="1.5"
        />
        <circle
          cx="200"
          cy="200"
          r="189"
          fill={paint("metal")}
          stroke="#f5d89a"
          strokeWidth=".8"
        />
        <circle cx="200" cy="200" r="182" fill="#795020" />
        <circle
          cx="200"
          cy="200"
          r="179"
          fill={paint("ivory")}
          stroke="#f6dfac"
          strokeWidth="1.5"
        />
        {Array.from({ length: 24 }, (_, index) => (
          <path
            key={index}
            d="M200 22v14"
            transform={"rotate(" + index * 15 + " 200 200)"}
            stroke="#b89a64"
            strokeOpacity=".48"
            strokeWidth=".75"
          />
        ))}
        <circle
          cx="200"
          cy="200"
          r="163"
          fill={paint("metal")}
          stroke="#fff0bd"
          strokeWidth="1"
        />
        <circle cx="200" cy="200" r="159" fill="#041e19" />
        <circle cx="200" cy="200" r="156" fill={paint("face")} />
        <circle
          cx="200"
          cy="200"
          r="154"
          fill="none"
          stroke="#c3a268"
          strokeOpacity=".6"
          strokeWidth=".8"
        />
        <g clipPath={paint("face-clip")}>{children}</g>
      </g>
    </>
  );
}

export function DialMarkings({ heading }: { heading: number }) {
  return (
    <>
      {Array.from({ length: 72 }, (_, index) => (
        <path
          key={index}
          d={index % 6 === 0 ? "M200 48v13" : "M200 48v6"}
          transform={"rotate(" + index * 5 + " 200 200)"}
          stroke="#f1d598"
          strokeWidth={index % 6 === 0 ? 1.8 : 0.8}
          strokeLinecap="round"
        />
      ))}
      {[
        { angle: 0, label: "N" },
        { angle: 90, label: "E" },
        { angle: 180, label: "S" },
        { angle: 270, label: "W" },
      ].map(({ angle, label }) => {
        const x = 200 + Math.sin((angle * Math.PI) / 180) * 128;
        const y = 200 - Math.cos((angle * Math.PI) / 180) * 128;
        return (
          <text
            key={label}
            className="qf-dial-labels"
            x={x}
            y={y}
            dominantBaseline="central"
            textAnchor="middle"
            fill="#fff4d8"
            transform={"rotate(" + heading + " " + x + " " + y + ")"}
          >
            {label}
          </text>
        );
      })}
    </>
  );
}

export function DialOrnament() {
  return (
    <g fill="none" stroke="#d7b879" strokeOpacity=".52">
      <circle cx="200" cy="200" r="105" strokeOpacity=".18" />
      <path d="M200 102 226 151 269 131 249 174 298 200 249 226 269 269 226 249 200 298 174 249 131 269 151 226 102 200 151 174 131 131 174 151Z" />
      <path
        d="M200 102 200 298M102 200H298M131 131 269 269M269 131 131 269"
        strokeOpacity=".17"
      />
      <path d="M200 126 274 200 200 274 126 200Z" strokeOpacity=".23" />
    </g>
  );
}

export function KaabaMedallion({ id }: { id: string }) {
  return (
    <>
      <path
        d="M0-22 8-15 16-16 15-8 22 0 15 8 16 16 8 15 0 22-8 15-16 16-15 8-22 0-15-8-16-16-8-15Z"
        fill={dialPaint(id, "gold")}
        stroke="#fff4cf"
        strokeWidth="1.2"
      />
      <circle r="15" fill="#092f26" stroke="#bc8c43" strokeWidth="1" />
      <path d="M-10-6 0-11 10-6 10 7 0 12-10 7Z" fill="#252824" />
      <path d="M0-1 10-6 10 7 0 12Z" fill="#101714" />
      <path
        d="M-10-2 0 3 10-2"
        stroke="#f3d18b"
        strokeWidth="2.8"
        fill="none"
      />
    </>
  );
}

export function DialPivot({ id }: { id: string }) {
  return (
    <g aria-hidden="true">
      <circle cx="201" cy="203" r="16" fill="#051e18" opacity=".6" />
      <circle
        cx="200"
        cy="200"
        r="15"
        fill={dialPaint(id, "metal")}
        stroke="#f7dca4"
        strokeWidth="1.2"
      />
      <circle
        cx="200"
        cy="200"
        r="9"
        fill={dialPaint(id, "gold")}
        stroke="#996c32"
      />
      <circle cx="197" cy="197" r="2" fill="#fff6da" opacity=".8" />
    </g>
  );
}
