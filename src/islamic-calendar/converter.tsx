"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Field, Select, TextInput } from "@/design/components";
import { DateInput, Feedback } from "@/design/site-primitives";
import { Surface } from "@/design/layouts";
import {
  convertDate,
  gregorianLabel,
  hijriLabel,
  type Calculated,
  type Method,
} from "./data";

export function Converter({ method }: { method: Method }) {
  const [direction, setDirection] = useState<"gToH" | "hToG">("gToH");
  const [date, setDate] = useState("");
  const [result, setResult] = useState<Calculated | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  function reset() {
    request.current?.abort();
    setResult(null);
    setError("");
    setBusy(false);
  }

  return (
    <Surface variant="product" className="ic-converter">
      <h2 id="ic-converter-title">Date converter</h2>
      <p>Convert between Hijri and Gregorian civil dates.</p>
      <form
        aria-labelledby="ic-converter-title"
        onSubmit={async (event) => {
          event.preventDefault();
          reset();
          const controller = new AbortController();
          request.current = controller;
          setBusy(true);
          try {
            const value = await convertDate(
              direction,
              date,
              method,
              controller.signal,
            );
            if (!controller.signal.aborted) setResult(value);
          } catch {
            if (!controller.signal.aborted)
              setError("Date unavailable. Check the date and calendar method.");
          } finally {
            if (!controller.signal.aborted) setBusy(false);
          }
        }}
      >
        <Field id="ic-conversion-direction" label="Convert from">
          <Select
            id="ic-conversion-direction"
            value={direction}
            onChange={(event) => {
              reset();
              setDirection(event.target.value === "hToG" ? "hToG" : "gToH");
              setDate("");
            }}
          >
            <option value="gToH">Gregorian to Hijri</option>
            <option value="hToG">Hijri to Gregorian</option>
          </Select>
        </Field>
        <Field id="ic-conversion-date" label="Date">
          {direction === "gToH" ? (
            <DateInput
              id="ic-conversion-date"
              required
              min="0001-01-01"
              max="9998-12-31"
              value={date}
              onChange={(event) => {
                reset();
                setDate(event.target.value);
              }}
            />
          ) : (
            <TextInput
              id="ic-conversion-date"
              placeholder="YYYY-MM-DD (AH)"
              pattern="[0-9]{4}-[0-9]{2}-[0-9]{2}"
              required
              value={date}
              onChange={(event) => {
                reset();
                setDate(event.target.value);
              }}
            />
          )}
        </Field>
        <Button variant="primary" type="submit" disabled={busy}>
          {busy ? "Converting…" : "Convert date"}
        </Button>
      </form>
      {error && <Feedback tone="error">{error}</Feedback>}
      {result && (
        <div className="ic-conversion-result" role="status">
          <strong>
            {direction === "gToH"
              ? hijriLabel(result.date)
              : gregorianLabel(result.date)}
          </strong>
          <p>Calculated · not locally confirmed.</p>
        </div>
      )}
    </Surface>
  );
}
