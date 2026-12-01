"use client";

import { useState } from "react";
import { calculateQibla, type QiblaResult } from "../../engines/qibla";
import { compassPoint, dialPoint, turnFromTrueHeading } from "../../engines/qibla/compass";

export function Finder() {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [heading, setHeading] = useState("");
  const [result, setResult] = useState<QiblaResult | null>(null);
  const [message, setMessage] = useState("");
  const [locating, setLocating] = useState(false);

  function calculate(lat: string, lon: string) {
    try {
      if (!lat.trim() || !lon.trim()) throw new RangeError();
      setResult(calculateQibla({ latitude: Number(lat), longitude: Number(lon) }));
      setMessage("");
    } catch {
      setResult(null);
      setMessage("Enter a valid latitude and longitude.");
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      setMessage("Location is unavailable. Enter coordinates manually.");
      return;
    }
    setLocating(true);
    setResult(null);
    setMessage("Requesting your location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const lat = String(coords.latitude);
        const lon = String(coords.longitude);
        setLatitude(lat);
        setLongitude(lon);
        calculate(lat, lon);
        setLocating(false);
      },
      () => {
        setMessage("Location permission denied or unavailable. Enter coordinates manually.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  const bearing = result?.status === "calculated" ? result.direction : null;
  const headingValue = heading.trim() ? Number(heading) : NaN;
  const headingValid = Number.isFinite(headingValue) && headingValue >= 0 && headingValue < 360;
  const turn = bearing !== null && headingValid ? turnFromTrueHeading(bearing, headingValue) : null;
  return (
    <div className="qibla-layout">
      <form className="qibla-panel" onSubmit={(event) => { event.preventDefault(); calculate(latitude, longitude); }}>
        <h2>Location</h2>
        <button type="button" disabled={locating} onClick={locate}>Use my location</button>
        <p className="qibla-note">Optional browser permission. Coordinates are processed locally in this page.</p>
        <label>Latitude <input required type="number" min="-90" max="90" step="any" value={latitude} disabled={locating} onChange={(event) => { setLatitude(event.target.value); setResult(null); }} /></label>
        <label>Longitude <input required type="number" min="-180" max="180" step="any" value={longitude} disabled={locating} onChange={(event) => { setLongitude(event.target.value); setResult(null); }} /></label>
        <button type="submit" disabled={locating}>Calculate Qibla</button>
        <p role="status">{message}</p>
        <label>Optional true-north heading (degrees)
          <input type="number" min="0" max="359.999999" step="any" value={heading} onChange={(event) => setHeading(event.target.value)} />
        </label>
        <p className="qibla-note">Use a separately calibrated compass set to true north. Do not enter a magnetic heading. This preview does not read motion sensors.</p>
      </form>
      <section className="qibla-panel" aria-label="Qibla result">
        <h2>North-up direction</h2>
        {bearing === null ? (
          <p>{result?.status === "unavailable" ? "A unique bearing is unavailable at this location." : "Enter coordinates or use your location to calculate the direction."}</p>
        ) : (
          <>
            <svg viewBox="0 0 320 256" role="img" aria-label={`Qibla bearing ${bearing.toFixed(2)} degrees true north`} className="qibla-dial">
              <circle cx="160" cy="132" r="112" fill="#fff" stroke="#23403b" strokeWidth="1.5" />
              {Array.from({ length: 72 }, (_, i) => {
                const start = dialPoint(i * 5, i % 6 === 0 ? 96 : 103);
                const end = dialPoint(i * 5, 109);
                return <line key={i} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#8b9b91" strokeWidth={i % 6 === 0 ? 1.6 : 0.7} />;
              })}
              <g textAnchor="middle" fill="#23403b" fontSize="12">
                <text x="160" y="52">N · 0°</text><text x="242" y="136">E</text><text x="160" y="220">S</text><text x="78" y="136">W</text>
              </g>
              {headingValid && <g transform={`rotate(${headingValue} 160 132)`}><line x1="160" y1="132" x2="160" y2="63" stroke="#aa721b" strokeWidth="3" strokeDasharray="5 4" /></g>}
              <g transform={`rotate(${bearing} 160 132)`}><path d="M160 61 L147 89 L155 85 L155 132 L165 132 L165 85 L173 89 Z" fill="#167a59" /></g>
              <circle cx="160" cy="132" r="4" fill="#23403b" />
            </svg>
            <output className="qibla-bearing">{bearing.toFixed(2)}° · {compassPoint(bearing)}</output>
            <p>Clockwise from true north. Green arrow: Qibla.</p>
            {headingValid && <p>Dashed amber line: your entered heading.</p>}
            {heading.trim() && !headingValid && <p role="status">Heading must be at least 0° and less than 360°.</p>}
            {turn !== null && <p role="status">{Math.abs(turn) < 0.005 ? "Entered heading matches the calculated bearing." : `Turn ${Math.abs(turn).toFixed(2)}° ${turn < 0 ? "left" : "right"} from your entered heading.`}</p>}
            <p className="qibla-note">Direction accuracy depends on the coordinates and your independent north reference.</p>
          </>
        )}
      </section>
    </div>
  );
}
