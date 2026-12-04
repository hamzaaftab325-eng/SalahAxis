"use client";

import { useState } from "react";
import { Button } from "@/design/components";
import { Icon } from "@/design/product-icons";
import { hijriLabel, iso } from "@/product/prayer-data";
import { formatTime, schedule, type Row } from "./data";

const pageSize = 14;

export function MobileTimetable({
  rows,
  referenceDate,
  todayDate,
  hijri,
  clock,
}: {
  rows: Row[];
  referenceDate: string;
  todayDate: string;
  hijri: boolean;
  clock: string;
}) {
  const index = Math.max(
    0,
    rows.findIndex((row) => iso(row.date) === referenceDate),
  );
  const selectedDate = iso(rows[index]!.date);
  const [page, setPage] = useState(() => Math.floor(index / pageSize));
  const [expanded, setExpanded] = useState(selectedDate);
  const start = page * pageSize;
  const visible = rows.slice(start, start + pageSize);

  function move(next: number) {
    setPage(next);
    setExpanded(iso(rows[next * pageSize]!.date));
  }

  return (
    <div className="pt-mobile-timetable">
      {rows.length > pageSize && (
        <div
          className="pt-day-pagination"
          role="group"
          aria-label="Browse timetable days"
        >
          <Button disabled={page === 0} onClick={() => move(page - 1)}>
            Previous days
          </Button>
          <span role="status">
            Days {start + 1}–{Math.min(start + pageSize, rows.length)} of{" "}
            {rows.length}
          </span>
          <Button
            disabled={start + pageSize >= rows.length}
            onClick={() => move(page + 1)}
          >
            Next days
          </Button>
        </div>
      )}
      <ul className="pt-day-list" aria-label="Prayer timetable by day">
        {visible.map((row) => {
          const date = iso(row.date);
          const open = expanded === date;
          const id = "pt-day-" + date;
          const hijriDate = row.hijri
            ? "Calculated Hijri · " + hijriLabel(row.hijri)
            : hijriLabel(null);
          return (
            <li
              key={date}
              className="pt-day-card"
              data-today={date === todayDate}
            >
              <Button
                variant="ghost"
                className="pt-day-toggle"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setExpanded(open ? "" : date)}
              >
                <span className="pt-day-dates">
                  <strong>{hijri ? hijriDate : date}</strong>
                  <small>{hijri ? "Gregorian · " + date : hijriDate}</small>
                  {date === todayDate && (
                    <small className="pt-day-indicator">Today</small>
                  )}
                  {date === selectedDate && date !== todayDate && (
                    <small className="pt-day-indicator">Selected day</small>
                  )}
                </span>
                <Icon name="chevron" />
              </Button>
              <div id={id} hidden={!open}>
                {open && (
                  <dl className="pt-day-times">
                    {schedule
                      .filter((name) => name !== "Sunrise")
                      .map((name) => (
                        <div key={name} data-prayer={name}>
                          <dt>{name}</dt>
                          <dd>{formatTime(row.timings[name], clock)}</dd>
                        </div>
                      ))}
                    <div className="pt-day-sunrise" data-prayer="Sunrise">
                      <dt>Sunrise (solar event)</dt>
                      <dd>{formatTime(row.timings.Sunrise, clock)}</dd>
                    </div>
                  </dl>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
