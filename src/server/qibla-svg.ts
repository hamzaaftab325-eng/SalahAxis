import { compassPoint, dialPoint } from "../engines/qibla/compass";

/** Static north-up diagram. Never represents a device sensor reading. */
export function qiblaSvg(bearing: number, size: number) {
  const direction = bearing.toFixed(6);
  const display = bearing.toFixed(2);
  const point = compassPoint(bearing);
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const angle = i * 5;
    const start = dialPoint(angle, i % 6 === 0 ? 96 : 103);
    const end = dialPoint(angle, 109);
    return `<line x1="${start.x.toFixed(3)}" y1="${start.y.toFixed(3)}" x2="${end.x.toFixed(3)}" y2="${end.y.toFixed(3)}" stroke-width="${i % 6 === 0 ? 1.6 : 0.7}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 320 320" role="img" aria-labelledby="title desc"><title id="title">Qibla bearing ${direction} degrees true north</title><desc id="desc">Static north-up compass, Qibla toward ${point}. Align with true north; this image does not track device orientation.</desc><rect width="320" height="320" rx="16" fill="#faf9f4"/><circle cx="160" cy="132" r="112" fill="#fff" stroke="#23403b" stroke-width="1.5"/><g stroke="#8b9b91">${ticks}</g><g font-family="system-ui,sans-serif" text-anchor="middle" fill="#23403b" font-size="12" font-weight="600"><text x="160" y="52">N · 0°</text><text x="242" y="136">E</text><text x="160" y="220">S</text><text x="78" y="136">W</text></g><g transform="rotate(${direction} 160 132)"><path d="M160 61 L147 89 L155 85 L155 132 L165 132 L165 85 L173 89 Z" fill="#167a59"/></g><circle cx="160" cy="132" r="4" fill="#23403b"/><g font-family="system-ui,sans-serif" text-anchor="middle" fill="#23403b"><text x="160" y="271" font-size="24" font-weight="700">${display}° · ${point}</text><text x="160" y="289" font-size="11">Qibla · clockwise from true north</text><text x="160" y="305" font-size="10">Static diagram · not a live device compass</text></g></svg>`;
}
