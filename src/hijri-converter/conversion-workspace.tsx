"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Field, Select, TextInput } from "@/design/components";
import { DateInput, Feedback } from "@/design/site-primitives";
import { Icon } from "@/design/product-icons";
import {
  convertDate,
  gregorianLabel,
  hijriLabel,
  iso,
  localToday,
  months,
  type Calculated,
  type Method,
} from "@/islamic-calendar/data";

type Direction = "gToH" | "hToG";

const methodLabels: Record<Method, string> = {
  UAQ: "Umm al-Qura",
  MATHEMATICAL: "Mathematical Hijri",
};

function hijriInput(year: string, month: string, day: string) {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (
    !/^\d{1,4}$/.test(year) ||
    !Number.isInteger(y) ||
    y < 1 ||
    y > 9998 ||
    !Number.isInteger(m) ||
    m < 1 ||
    m > 12 ||
    !Number.isInteger(d) ||
    d < 1 ||
    d > 30
  )
    return "";
  return iso({ year: y, month: m, day: d });
}

export function ConversionWorkspace() {
  const [direction, setDirection] = useState<Direction>("gToH");
  const [method, setMethod] = useState<Method>("UAQ");
  const [date, setDate] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("1");
  const [day, setDay] = useState("");
  const [result, setResult] = useState<Calculated | null>(null);
  const [submitted, setSubmitted] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  function reset() {
    request.current?.abort();
    setResult(null);
    setSubmitted("");
    setError("");
    setBusy(false);
  }

  function chooseDirection(next: Direction) {
    if (direction === next) return;
    reset();
    setDirection(next);
  }

  async function calculate(next: Direction, input: string) {
    reset();
    if (!input) {
      setError("Choose a valid civil date before converting.");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      const value = await convertDate(next, input, method, controller.signal);
      if (!controller.signal.aborted) {
        setSubmitted(input);
        setResult(value);
      }
    } catch {
      if (!controller.signal.aborted)
        setError(
          "Date unavailable for this method. Check the day, month, year and supported range.",
        );
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function useToday() {
    const today = localToday();
    setDirection("gToH");
    setDate(today);
    void calculate("gToH", today);
  }

  function reverse() {
    if (!result) return;
    const next = direction === "gToH" ? "hToG" : "gToH";
    const value = result.date;
    reset();
    setDirection(next);
    if (next === "hToG") {
      setYear(String(value.year));
      setMonth(String(value.month));
      setDay(String(value.day));
    } else {
      setDate(iso(value));
    }
  }

  const inputDate = submitted
    ? {
        year: Number(submitted.slice(0, 4)),
        month: Number(submitted.slice(5, 7)),
        day: Number(submitted.slice(8, 10)),
      }
    : null;

  return (
    <section
      className="hc-workspace"
      id="date-converter"
      aria-labelledby="hc-workspace-title"
    >
      <div className="hc-workspace-head">
        <div>
          <p className="lp-eyebrow">Lunar & solar dates</p>
          <h2 id="hc-workspace-title">Convert a date</h2>
        </div>
        <Button variant="subtle" onClick={useToday}>
          <Icon name="calendar" /> Today’s date
        </Button>
      </div>
      <div className="hc-workspace-grid">
        <form
          aria-labelledby="hc-workspace-title"
          className="hc-form"
          onSubmit={(event) => {
            event.preventDefault();
            void calculate(
              direction,
              direction === "gToH" ? date : hijriInput(year, month, day),
            );
          }}
        >
          <div className="hc-direction" role="group" aria-label="Convert from">
            <Button
              variant={direction === "gToH" ? "primary" : "subtle"}
              aria-pressed={direction === "gToH"}
              onClick={() => chooseDirection("gToH")}
            >
              <Icon name="calendar" /> Gregorian → Hijri
            </Button>
            <Button
              variant={direction === "hToG" ? "primary" : "subtle"}
              aria-pressed={direction === "hToG"}
              onClick={() => chooseDirection("hToG")}
            >
              <Icon name="moon" /> Hijri → Gregorian
            </Button>
          </div>
          {direction === "gToH" ? (
            <Field id="hc-gregorian" label="Gregorian date">
              <DateInput
                id="hc-gregorian"
                required
                min="0001-01-01"
                max="9998-12-31"
                value={date}
                onChange={(event) => {
                  reset();
                  setDate(event.target.value);
                }}
              />
            </Field>
          ) : (
            <div className="hc-hijri-fields">
              <Field id="hc-year" label="Hijri year (AH)">
                <TextInput
                  id="hc-year"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={9998}
                  required
                  value={year}
                  onChange={(event) => {
                    reset();
                    setYear(event.target.value);
                  }}
                />
              </Field>
              <Field id="hc-month" label="Hijri month">
                <Select
                  id="hc-month"
                  value={month}
                  onChange={(event) => {
                    reset();
                    setMonth(event.target.value);
                  }}
                >
                  {months.map((name, index) => (
                    <option key={name} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="hc-day" label="Hijri day">
                <TextInput
                  id="hc-day"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={30}
                  required
                  value={day}
                  onChange={(event) => {
                    reset();
                    setDay(event.target.value);
                  }}
                />
              </Field>
            </div>
          )}
          <Field id="hc-method" label="Calendar method">
            <Select
              id="hc-method"
              value={method}
              onChange={(event) => {
                reset();
                setMethod(
                  event.target.value === "MATHEMATICAL"
                    ? "MATHEMATICAL"
                    : "UAQ",
                );
              }}
            >
              <option value="UAQ">Umm al-Qura</option>
              <option value="MATHEMATICAL">Mathematical Hijri</option>
            </Select>
          </Field>
          <p className="hc-method-note">
            {method === "UAQ"
              ? "Table coverage: 1300–1600 AH (12 November 1882 – 25 November 2174)."
              : "Arithmetic calendar convention. Dates before the Hijri epoch or outside the supported range are unavailable."}
          </p>
          <Button
            className="hc-submit"
            variant="primary"
            type="submit"
            disabled={busy}
          >
            <Icon name="convert" /> {busy ? "Converting…" : "Convert date"}
          </Button>
          {error && <Feedback tone="error">{error}</Feedback>}
        </form>
        <div className="hc-result" aria-busy={busy}>
          <div className="hc-result-mark">
            <Icon name={direction === "gToH" ? "moon" : "calendar"} />
          </div>
          <p className="lp-eyebrow">Converted date</p>
          <div role="status" data-testid="hc-result">
            {result && inputDate ? (
              <>
                <strong className="hc-result-value">
                  {direction === "gToH"
                    ? hijriLabel(result.date)
                    : gregorianLabel(result.date)}
                </strong>
                <p>
                  Corresponding to{" "}
                  {direction === "gToH"
                    ? gregorianLabel(inputDate)
                    : hijriLabel(inputDate)}
                </p>
                <p className="hc-result-method">
                  <Icon name="check" /> {methodLabels[method]} · Calculated
                </p>
                <p>Not locally confirmed.</p>
              </>
            ) : (
              <>
                <strong className="hc-result-value">
                  {busy ? "Calculating…" : "Your date appears here"}
                </strong>
                <p>Select a date and calendar method to see its equivalent.</p>
              </>
            )}
          </div>
          {result && (
            <Button className="hc-reverse" variant="ghost" onClick={reverse}>
              <Icon name="convert" /> Reverse conversion
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
