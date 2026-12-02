"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Select, TextInput } from "@/design/components";
import { Icon } from "./icons";
import type { Location } from "./data";

type Country = { code: string; name: string; count: number };
type City = {
  id: number;
  name: string;
  ascii: string;
  admin1: string;
  latitude: number;
  longitude: number;
};
type CityResult = { country: string; cities: City[]; error: boolean };

export function countryName(code: string) {
  return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
}

export function locationLabel(location: Location) {
  return location.city && location.country
    ? location.city + ", " + countryName(location.country)
    : "Current coordinates";
}

function normalize(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/gu, " ");
}

async function json(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(path, { signal });
  if (!response.ok) throw Error("Location directory unavailable");
  return response.json();
}

function isCountry(value: unknown): value is Country {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<Country>;
  return (
    typeof v.code === "string" &&
    /^[A-Z]{2}$/.test(v.code) &&
    typeof v.name === "string" &&
    typeof v.count === "number" &&
    v.count > 0
  );
}

function isCity(value: unknown): value is City {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<City>;
  return (
    typeof v.id === "number" &&
    Number.isSafeInteger(v.id) &&
    typeof v.name === "string" &&
    typeof v.ascii === "string" &&
    typeof v.admin1 === "string" &&
    typeof v.latitude === "number" &&
    Number.isFinite(v.latitude) &&
    Math.abs(v.latitude) <= 90 &&
    typeof v.longitude === "number" &&
    Number.isFinite(v.longitude) &&
    Math.abs(v.longitude) <= 180
  );
}

export function LocationPicker({
  location,
  onChoose,
}: {
  location: Location;
  onChoose: (location: Location) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState(location.country ?? "PK");
  const [countries, setCountries] = useState<Country[] | null>(null);
  const [countryError, setCountryError] = useState(false);
  const [result, setResult] = useState<CityResult | null>(null);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<City | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    void json("/location-index/countries.json", controller.signal)
      .then((value) => {
        const list = (value as { countries?: unknown } | null)?.countries;
        if (!Array.isArray(list) || !list.length || !list.every(isCountry))
          throw Error("Invalid country directory");
        if (!controller.signal.aborted) {
          setCountries(list);
          setCountryError(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setCountryError(true);
      });
    return () => controller.abort();
  }, [open, retry]);
  useEffect(() => {
    if (!open || !countries?.some((item) => item.code === country)) return;
    const controller = new AbortController();
    void json("/location-index/" + country + ".json", controller.signal)
      .then((value) => {
        if (!Array.isArray(value) || !value.every(isCity))
          throw Error("Invalid city directory");
        if (!controller.signal.aborted)
          setResult({ country, cities: value, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult({ country, cities: [], error: true });
      });
    return () => controller.abort();
  }, [open, country, countries, retry]);
  const current = result?.country === country ? result : null;
  const needle = normalize(query);
  const matches =
    current?.cities.filter(
      (city) =>
        normalize(city.name).includes(needle) ||
        normalize(city.ascii).includes(needle),
    ) ?? [];
  const shown = matches.slice(0, 30);
  const label = locationLabel(location);
  function show() {
    setCountry(location.country ?? "PK");
    setQuery("");
    setChosen(null);
    setOpen(true);
    dialog.current?.showModal();
  }
  return (
    <div className="lp-location-picker">
      <Button
        ref={opener}
        className="lp-location-trigger"
        aria-label={"Change location: " + label}
        aria-haspopup="dialog"
        onClick={show}
      >
        <Icon name="location" />
        <span>{label}</span>
        <Icon name="chevron" />
      </Button>
      <dialog
        ref={dialog}
        className="lp-location-dialog"
        aria-labelledby="lp-location-title"
        onKeyDownCapture={(event) => {
          // Search inputs can consume Escape to clear their value.
          // The modal must consistently close and restore its opener instead.
          if (event.key === "Escape" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.close();
          }
        }}
        onClose={() => {
          setOpen(false);
          opener.current?.focus({ preventScroll: true });
        }}
      >
        <div className="lp-location-dialog-head">
          <div>
            <p className="lp-eyebrow">Your prayer schedule</p>
            <h2 id="lp-location-title">Choose your location</h2>
          </div>
          <Button
            className="lp-icon-button"
            variant="ghost"
            aria-label="Close location picker"
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
          </Button>
        </div>
        <p>
          Choose a country and search its cities. Calculations use the selected
          city’s actual coordinates.
        </p>
        <label htmlFor="lp-country">Country or territory</label>
        <Select
          id="lp-country"
          value={country}
          disabled={!countries}
          onChange={(event) => {
            setCountry(event.target.value);
            setQuery("");
            setChosen(null);
          }}
        >
          {!countries && (
            <option value={country}>{countryName(country)}</option>
          )}
          {countries?.map((item) => (
            <option key={item.code} value={item.code}>
              {item.name}
            </option>
          ))}
        </Select>
        <label htmlFor="lp-city-search">Search city</label>
        <TextInput
          id="lp-city-search"
          type="search"
          placeholder="Type a city name"
          maxLength={200}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setChosen(null);
          }}
          disabled={!current || current.error}
        />
        <div className="lp-city-status" role="status">
          {countryError || current?.error
            ? "Location directory unavailable."
            : !current
              ? "Loading locations…"
              : !matches.length
                ? "No matching cities. Try another spelling or use location detection."
                : needle
                  ? "Showing " +
                    shown.length +
                    " of " +
                    matches.length +
                    " matching places."
                  : "Popular places · search to find more."}
        </div>
        {(countryError || current?.error) && (
          <Button
            onClick={() => {
              setCountryError(false);
              setResult(null);
              setRetry((value) => value + 1);
            }}
          >
            Retry location directory
          </Button>
        )}
        <div
          className="lp-city-results"
          role="group"
          aria-label="Matching cities"
        >
          {shown.map((city) => (
            <label className="lp-city-choice" key={city.id}>
              <input
                type="radio"
                name="lp-selected-city"
                checked={chosen?.id === city.id}
                onChange={() => setChosen(city)}
              />
              <span>
                <strong>{city.name}</strong>
                <small>
                  {city.admin1 ? "Region code " + city.admin1 + " · " : ""}
                  {city.latitude.toFixed(3)}°, {city.longitude.toFixed(3)}°
                </small>
              </span>
            </label>
          ))}
        </div>
        <Button
          className="lp-gold lp-apply-location"
          disabled={!chosen}
          onClick={() => {
            if (!chosen) return;
            onChoose({
              kind: "coordinates",
              latitude: chosen.latitude,
              longitude: chosen.longitude,
              city: chosen.name,
              country,
            });
            dialog.current?.close();
          }}
        >
          Apply location
          <Icon name="arrow" />
        </Button>
        <small className="lp-location-attribution">
          City data: <a href="https://www.geonames.org/">GeoNames</a> ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> ·{" "}
          <a href="/data-notices">Data notices</a>. Coverage is limited to the
          reviewed snapshot.
        </small>
      </dialog>
    </div>
  );
}
