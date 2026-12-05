"use client";

import { useState, useEffect } from "react";
import { Button, Select, Field, TextInput } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { tuneOrder } from "@/domain/prayer-contract";
import { record } from "@/product/prayer-data";
import {
  decodeSettings,
  defaults,
  validSettings,
  type Settings,
} from "@/prayer-times/data";
import { methodDefaults } from "@/prayer-times/content";

export function Preferences({
  settings,
  onApply,
}: {
  settings: Settings;
  onApply: (value: Settings) => void;
}) {
  const [draft, setDraft] = useState(settings);
  const [methods, setMethods] = useState(methodDefaults);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/v1/methods", { signal: controller.signal })
      .then((r) => r.json())
      .then((value: unknown) => {
        const raw = record(value).data;
        if (!controller.signal.aborted && Array.isArray(raw)) {
          const options = raw
            .map(record)
            .filter(
              (v) => typeof v.id === "number" && typeof v.name === "string",
            )
            .map((v) => ({
              id: String(v.id),
              name:
                String(v.name) +
                (v.experimental === true ? " (experimental)" : ""),
            }));
          if (options.length) setMethods(options);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  function change(key: Exclude<keyof Settings, "tune">, value: string) {
    setDraft((s) => ({ ...s, [key]: value }));
    setMessage("");
  }
  function field(
    key: Exclude<keyof Settings, "tune">,
    label: string,
    options: readonly (readonly [string, string])[],
  ) {
    return (
      <Field label={label} id={"pt-" + key}>
        <Select
          id={"pt-" + key}
          value={draft[key]}
          onChange={(e) => change(key, e.target.value)}
        >
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </Select>
      </Field>
    );
  }
  function segments(
    key: "school" | "clock",
    label: string,
    options: readonly (readonly [string, string])[],
  ) {
    return (
      <fieldset className="pt-setting-segments" id={"pt-" + key}>
        <legend>{label}</legend>
        <div className="pt-segments">
          {options.map(([value, text]) => (
            <Button
              key={value}
              aria-pressed={draft[key] === value}
              onClick={() => change(key, value)}
            >
              {text}
            </Button>
          ))}
        </div>
      </fieldset>
    );
  }
  function input(
    key: Exclude<keyof Settings, "tune">,
    label: string,
    min: number,
    max: number,
    step = 1,
  ) {
    return (
      <Field label={label} id={"pt-" + key}>
        <TextInput
          id={"pt-" + key}
          type="number"
          min={min}
          max={max}
          step={step}
          value={draft[key]}
          onChange={(e) => change(key, e.target.value)}
        />
      </Field>
    );
  }
  function apply() {
    if (!validSettings(draft)) {
      setMessage("Check the calculation settings and numeric limits.");
      return;
    }
    onApply(draft);
    setMessage("Settings applied to your daily schedule and timetable.");
  }
  return (
    <details className="pt-applied-settings pt-settings-panel" id="preferences">
      <summary>
        <Icon name="settings" />
        <span>
          <strong>Calculation settings</strong>
          <small>
            {methods.find((m) => m.id === settings.method)?.name ??
              "Method " + settings.method}{" "}
            · {settings.school === "1" ? "Hanafi" : "Standard"} ·{" "}
            {settings.clock}-hour
          </small>
        </span>
        <span className="pt-settings-edit" aria-hidden="true">
          Edit
        </span>
        <Icon name="chevron" />
      </summary>
      <div className="sa-site-card pt-card pt-preferences">
        <div className="pt-fields">
          <Field label="Calculation method" id="pt-method">
            <Select
              id="pt-method"
              value={draft.method}
              onChange={(e) => change("method", e.target.value)}
            >
              {methods.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          {segments("school", "Asr calculation", [
            ["0", "Standard"],
            ["1", "Hanafi"],
          ])}
          {segments("clock", "Time format", [
            ["12", "12-hour (AM/PM)"],
            ["24", "24-hour"],
          ])}
          {field("calendar", "Hijri calendar", [
            ["UAQ", "Umm al-Qura (calculated)"],
            ["MATHEMATICAL", "Mathematical Hijri"],
          ])}
        </div>
        {draft.method === "4" && (
          <div className="pt-fields">
            {field("ramadan", "Calculated Ramadan evening policy", [
              ["civil-day", "Civil day label"],
              ["sunset-next-day", "Following day label"],
            ])}
            <p>
              Choose the explicit calendar convention. This is not a confirmed
              Ramadan date.
            </p>
          </div>
        )}
        {draft.method === "99" && (
          <div className="pt-fields">
            {input("fajr", "Fajr angle (degrees)", 0.001, 30, 0.001)}
            {field("ishaKind", "Isha rule", [
              ["Angle", "Angle"],
              ["Minutes", "Minutes after sunset"],
            ])}
            {input(
              "isha",
              "Isha value",
              draft.ishaKind === "Angle" ? 0.001 : 0,
              draft.ishaKind === "Angle" ? 30 : 240,
              0.001,
            )}
            {field("maghribKind", "Maghrib rule", [
              ["Angle", "Angle"],
              ["Minutes", "Minutes after sunset"],
            ])}
            {input(
              "maghrib",
              "Maghrib value",
              draft.maghribKind === "Angle" ? 0.001 : 0,
              draft.maghribKind === "Angle" ? 30 : 240,
              0.001,
            )}
          </div>
        )}
        <details className="pt-advanced">
          <summary>
            Advanced calculation settings <Icon name="settings" />
          </summary>
          <div className="pt-fields">
            {field("high", "High-latitude method", [
              ["1", "Middle of the night"],
              ["2", "One-seventh of the night"],
              ["3", "Angle-based"],
            ])}
            {field("midnight", "Midnight convention", [
              ["default", "Method default"],
              ["0", "Sunset to sunrise"],
              ["1", "Sunset to Fajr"],
            ])}
            {field("rounding", "Rounding", [
              ["nearest", "Nearest minute"],
              ["up", "Round up"],
              ["none", "None"],
            ])}
            {field("shafaq", "Twilight (seasonal method)", [
              ["general", "General"],
              ["ahmer", "Ahmer"],
              ["abyad", "Abyad"],
            ])}
            {input("imsak", "Imsak minutes before Fajr", 0, 120)}
            {input("adjustment", "Calculated Hijri adjustment (days)", -2, 2)}
          </div>
          <h3>Minute adjustments</h3>
          <p>
            Optional offsets, between −120 and +120 minutes. Consult your local
            masjid before adjusting a timetable.
          </p>
          <div className="pt-fields">
            {tuneOrder.map((name, i) => (
              <Field key={name} label={name + " offset"} id={"pt-tune-" + i}>
                <TextInput
                  id={"pt-tune-" + i}
                  type="number"
                  min="-120"
                  max="120"
                  value={draft.tune[i] ?? "0"}
                  onChange={(e) => {
                    const value = e.target.value;
                    setDraft((s) => ({
                      ...s,
                      tune: s.tune.map((old, j) => (j === i ? value : old)),
                    }));
                  }}
                />
              </Field>
            ))}
          </div>
        </details>
        <div className="pt-actions">
          <Button variant="primary" onClick={apply}>
            Apply settings <Icon name="check" />
          </Button>
        </div>
        <details className="pt-saved-settings">
          <summary>Saved preferences and reset</summary>
          <div className="pt-actions">
            <Button
              onClick={() => {
                setDraft(defaults);
                onApply(defaults);
                setMessage("Default settings restored.");
              }}
            >
              Reset to defaults
            </Button>
            <Button
              onClick={() => {
                try {
                  if (!validSettings(draft)) throw Error();
                  localStorage.setItem(
                    "salahaxis-prayer-preferences-v1",
                    JSON.stringify(draft),
                  );
                  setMessage(
                    "Preferences saved on this device; location was not stored.",
                  );
                } catch {
                  setMessage("Preferences could not be saved.");
                }
              }}
            >
              Save preferences
            </Button>
            <Button
              onClick={() => {
                try {
                  const raw = localStorage.getItem(
                    "salahaxis-prayer-preferences-v1",
                  );
                  const value = raw ? decodeSettings(JSON.parse(raw)) : null;
                  if (!value) throw Error();
                  setDraft(value);
                  onApply(value);
                  setMessage("Saved preferences applied.");
                } catch {
                  setMessage("No valid saved preferences found.");
                }
              }}
            >
              Load saved preferences
            </Button>
          </div>
        </details>
        <p role="status">{message}</p>
        <small>
          Only explicitly saved calculation preferences are stored on this
          device. Your precise location is not persisted by this page.
        </small>
      </div>
    </details>
  );
}
