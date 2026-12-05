"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Select, TextInput } from "@/design/components";
import { Icon } from "@/design/product-icons";
import type { Location } from "./location";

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
  actionLabel,
  searchResults = false,
}: {
  location: Location;
  onChoose: (location: Location) => void;
  actionLabel?: string;
  searchResults?: boolean;
}) {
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
  }
  function close() {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  }
  return (
    <div
      className="lp-location-picker"
      onKeyDownCapture={(event) => {
        if (open && event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
    >
      <Button
        ref={opener}
        className="lp-location-trigger"
        aria-label={actionLabel ? undefined : "Change location: " + label}
        aria-expanded={open}
        aria-controls="lp-location-panel"
        onClick={open ? close : show}
      >
        <Icon name="location" />
        {actionLabel && (
          <>
            <strong>{actionLabel}:</strong>{" "}
          </>
        )}
        <span>{label}</span>
        <Icon name="chevron" />
      </Button>
      <section
        id="lp-location-panel"
        className="lp-location-inline"
        hidden={!open}
        aria-labelledby="lp-location-title"
      >
        <div className="lp-location-heading">
          <h2 id="lp-location-title">Choose your location</h2>
          <Button
            className="lp-icon-button"
            variant="ghost"
            aria-label="Close location picker"
            onClick={close}
          >
            <Icon name="close" />
          </Button>
        </div>
        <div className="lp-location-fields">
          <label>
            <span id="lp-country-label">Country or territory</span>
            <Select
              aria-labelledby="lp-country-label"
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
          </label>
          <label>
            <span id="lp-city-search-label">Search city</span>
            <TextInput
              aria-labelledby="lp-city-search-label"
              type="search"
              placeholder="e.g. Islamabad"
              maxLength={200}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setChosen(null);
              }}
              disabled={!current || current.error}
            />
          </label>
          {searchResults ? (
            <fieldset
              className="pt-city-results"
              disabled={!!current?.error || countryError}
            >
              <legend>City search results</legend>
              <div className="pt-city-options">
                {shown.map((city) => (
                  <label key={city.id}>
                    <input
                      type="radio"
                      name="pt-city-result"
                      checked={chosen?.id === city.id}
                      onChange={() => setChosen(city)}
                    />
                    <span>
                      <strong>{city.name}</strong>
                      {city.admin1 && <small>{city.admin1}</small>}
                      {shown.some(
                        (other) =>
                          other.id !== city.id && other.name === city.name,
                      ) && (
                        <small>
                          {city.latitude.toFixed(2)}°,{" "}
                          {city.longitude.toFixed(2)}°
                        </small>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <label>
              <span id="lp-city-label">City</span>
              <Select
                aria-labelledby="lp-city-label"
                value={chosen ? String(chosen.id) : ""}
                disabled={!shown.length || !!current?.error || countryError}
                onChange={(event) => {
                  setChosen(
                    shown.find(
                      (city) => String(city.id) === event.target.value,
                    ) ?? null,
                  );
                }}
              >
                <option value="">Select a city</option>
                {shown.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                    {shown.some(
                      (other) =>
                        other.id !== city.id && other.name === city.name,
                    )
                      ? " · " +
                        (city.admin1 ? city.admin1 + " · " : "") +
                        city.latitude.toFixed(2) +
                        "°, " +
                        city.longitude.toFixed(2) +
                        "°"
                      : ""}
                  </option>
                ))}
              </Select>
            </label>
          )}
          <Button
            className="lp-gold lp-apply-location"
            disabled={!chosen || !!current?.error || countryError}
            onClick={() => {
              if (!chosen || current?.error || countryError) return;
              onChoose({
                kind: "coordinates",
                latitude: chosen.latitude,
                longitude: chosen.longitude,
                city: chosen.name,
                cityId: chosen.id,
                country,
              });
              close();
            }}
          >
            Apply location
            <Icon name="arrow" />
          </Button>
        </div>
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
                  : "Search for a city or choose from popular places."}
        </div>
        {(countryError || current?.error) && (
          <Button
            onClick={() => {
              setCountryError(false);
              setResult(null);
              setChosen(null);
              setRetry((value) => value + 1);
            }}
          >
            Retry location directory
          </Button>
        )}
        <small className="lp-location-attribution">
          City data: <a href="https://www.geonames.org/">GeoNames</a> ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> ·{" "}
          <a href="/data-notices">Data notices</a>. Coverage is limited to the
          reviewed snapshot.
        </small>
      </section>
    </div>
  );
}
