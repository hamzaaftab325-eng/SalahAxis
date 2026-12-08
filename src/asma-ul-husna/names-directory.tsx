"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Field, Select, TextInput } from "@/design/components";
import { Icon } from "@/design/product-icons";
import type { NameRecord, NameSource } from "@/engines/names";
import { filterNames, nameSelection, type NameOrder } from "./directory";

const pageSize = 6;

export function NamesDirectory({
  records,
  source,
}: {
  records: readonly NameRecord[];
  source: NameSource | null;
}) {
  const ready = source?.approval === "approved" && records.length === 99;
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<NameOrder>("number");
  const [view, setView] = useState<"cards" | "list">("cards");
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const filtered = filterNames(ready ? records : [], query, order);
  const current = nameSelection(filtered, selected);
  const first = Math.min(offset, Math.max(0, filtered.length - 1));
  const shown = filtered.slice(first, first + pageSize);

  return (
    <section
      className="an-directory"
      id="names-directory"
      aria-labelledby="an-directory-title"
    >
      <div className="an-directory-heading">
        <p className="lp-eyebrow">Discover and reflect</p>
        <h2 id="an-directory-title">
          Browse the 99 Names of <em>Allah.</em>
        </h2>
        <p>Arabic names, transliterations and English meanings in one place.</p>
      </div>
      <div className="an-toolbar">
        <Field id="an-search" label="Search names">
          <TextInput
            id="an-search"
            type="search"
            placeholder="Arabic, transliteration or meaning"
            maxLength={160}
            disabled={!ready}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOffset(0);
              setSelected(null);
            }}
          />
        </Field>
        <div className="an-view" role="group" aria-label="Directory layout">
          <Button
            variant={view === "cards" ? "primary" : "subtle"}
            aria-pressed={view === "cards"}
            disabled={!ready}
            onClick={() => setView("cards")}
          >
            <Icon name="layers" /> Cards
          </Button>
          <Button
            variant={view === "list" ? "primary" : "subtle"}
            aria-pressed={view === "list"}
            disabled={!ready}
            onClick={() => setView("list")}
          >
            <Icon name="menu" /> List
          </Button>
        </div>
        <Field id="an-sort" label="Sort names">
          <Select
            id="an-sort"
            disabled={!ready}
            value={order}
            onChange={(event) => {
              setOrder(
                event.target.value === "alphabetical"
                  ? "alphabetical"
                  : "number",
              );
              setOffset(0);
              setSelected(null);
            }}
          >
            <option value="number">Edition order</option>
            <option value="alphabetical">Alphabetical</option>
          </Select>
        </Field>
      </div>
      {ready ? (
        <>
          <div className="an-carousel" data-view={view}>
            {(view === "cards" ? shown : filtered).map((record) => (
              <Button
                key={record.number}
                className="an-name-card"
                aria-pressed={current?.number === record.number}
                onClick={() => setSelected(record.number)}
              >
                <span className="an-number">{record.number}</span>
                <span className="an-arabic" lang="ar" dir="rtl">
                  {record.arabic}
                </span>
                <strong>{record.transliteration}</strong>
                <span>{record.meaningEn}</span>
              </Button>
            ))}
          </div>
          {view === "cards" && filtered.length > 0 && (
            <div className="an-pagination">
              <Button
                disabled={first === 0}
                onClick={() => setOffset(Math.max(0, first - pageSize))}
              >
                Previous
              </Button>
              <p role="status">
                {first + 1}–{Math.min(first + pageSize, filtered.length)} of{" "}
                {filtered.length}
              </p>
              <Button
                disabled={first + pageSize >= filtered.length}
                onClick={() => setOffset(first + pageSize)}
              >
                Next
              </Button>
            </div>
          )}
          {!filtered.length && (
            <p role="status">No matching names. Try another search.</p>
          )}
        </>
      ) : (
        <div className="an-review" role="status" data-testid="an-review">
          <Icon name="shield" />
          <div>
            <h3>Content review in progress</h3>
            <p>
              The directory is not yet available. The Arabic collection, English
              meanings and source-specific rights require qualified review
              before publication.
            </p>
            <p>
              Read the complete list on the Islamic Relief Worldwide website
              while our own collection undergoes review.
            </p>
            <p>
              <a href="https://islamic-relief.org/99-names-of-allah-al-asma-ul-husna/">
                Read the 99 Names of Allah at Islamic Relief →
              </a>
            </p>
            <Link href="/data-notices">View data and licensing notices →</Link>
          </div>
        </div>
      )}
      <article className="an-detail" aria-labelledby="an-detail-title">
        <div className="an-detail-art" aria-hidden="true">
          <Icon name="book" />
          <span>Asma ul Husna</span>
        </div>
        <div className="an-detail-copy">
          <p className="lp-eyebrow">Name in focus</p>
          <h3 id="an-detail-title">
            {current?.transliteration ?? "A space for reflection"}
          </h3>
          {current ? (
            <>
              <p className="an-arabic" lang="ar" dir="rtl">
                {current.arabic}
              </p>
              <p>{current.meaningEn}</p>
              <p>
                Number {current.number} in this edition; not a universal
                ordering.
              </p>
              {source && (
                <p>
                  Source: <a href={source.sourceUrl}>{source.attribution}</a> ·{" "}
                  {source.license}
                </p>
              )}
            </>
          ) : (
            <p>
              Selected names and their reviewed meanings will appear here when
              the approved collection is available. No draft translations or
              audio are displayed.
            </p>
          )}
        </div>
      </article>
      {ready && source && (
        <details className="an-complete">
          <summary>Complete names directory</summary>
          <ol>
            {records.map((record) => (
              <li key={record.number}>
                <span lang="ar" dir="rtl">
                  {record.arabic}
                </span>
                {" · "}
                {record.transliteration} — {record.meaningEn}
              </li>
            ))}
          </ol>
          <p>
            Edition: {source.version}.{" "}
            <a href={source.sourceUrl}>{source.attribution}</a>
          </p>
        </details>
      )}
    </section>
  );
}
