"use client";

import { useState } from "react";

export function ContentPreviews() {
  const [number, setNumber] = useState(1);
  const [meaning, setMeaning] = useState(true);
  const [volume, setVolume] = useState(60);
  const [muted, setMuted] = useState(false);

  return (
    <section className="sa-wrap sa-section" aria-labelledby="content-title">
      <div className="sa-section-head">
        <div>
          <p className="sa-kicker">03 / Islamic content</p>
          <h2 id="content-title">Designed for reflection.</h2>
        </div>
        <p>
          Interactive design specimens. Public religious content and recordings
          remain outside this release.
        </p>
      </div>
      <div className="sa-lab-grid">
        <article className="sa-card sa-content-preview" id="names-preview">
          <h3>Asma al-Husna preview</h3>
          <div className="sa-content-specimen">
            <p className="sa-kicker">Entry {number} of 99</p>
            <p lang="ar" dir="rtl" className="sa-arabic">
              الاسم
            </p>
            <p className="sa-small">Arabic field specimen, not a divine name</p>
            {meaning && <p>Transliteration and English meaning</p>}
          </div>
          <div className="sa-actions">
            <button
              type="button"
              className="sa-button sa-button-subtle"
              disabled={number === 1}
              onClick={() => setNumber((n) => Math.max(1, n - 1))}
            >
              Previous entry
            </button>
            <button
              type="button"
              className="sa-button sa-button-subtle"
              disabled={number === 99}
              onClick={() => setNumber((n) => Math.min(99, n + 1))}
            >
              Next entry
            </button>
          </div>
          <button
            type="button"
            className="sa-button sa-button-subtle"
            aria-pressed={meaning}
            onClick={() => setMeaning((v) => !v)}
          >
            {meaning ? "Hide meaning field" : "Show meaning field"}
          </button>
          <p className="sa-small">
            The owner-approved dataset is not yet published. This preview
            contains no religious translations.
          </p>
        </article>
        <article className="sa-card sa-content-preview" id="adhan-preview">
          <h3>Adhan player preview</h3>
          <div className="sa-content-specimen">
            <p className="sa-kicker">Listening experience</p>
            <svg
              viewBox="0 0 192 56"
              className="sa-audio-wave"
              aria-hidden="true"
            >
              <path
                d="M4 28H16L22 18L30 38L39 8L49 48L59 16L68 38L77 23L85 30L96 10L107 46L118 20L128 34L138 13L149 42L160 23L168 28H188"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="sa-small">
              Decorative waveform · No recording loaded
            </p>
            <button
              type="button"
              className="sa-button sa-button-subtle"
              disabled
            >
              Play Adhan
            </button>
          </div>
          <label className="sa-label" htmlFor="sa-volume">
            Preview volume: {muted ? 0 : volume}%
          </label>
          <input
            id="sa-volume"
            type="range"
            min="0"
            max="100"
            value={volume}
            disabled={muted}
            onChange={(event) => setVolume(Number(event.target.value))}
          />
          <button
            type="button"
            className="sa-button sa-button-subtle"
            aria-pressed={muted}
            onClick={() => setMuted((v) => !v)}
          >
            {muted ? "Unmute preview" : "Mute preview"}
          </button>
          <p className="sa-small">
            Recording rights and qualified review are required before playback.
            Volume controls demonstrate local UI state.
          </p>
        </article>
      </div>
    </section>
  );
}
