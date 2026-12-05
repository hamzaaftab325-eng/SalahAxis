"use client";

import { useRef, type KeyboardEvent } from "react";
import { Button } from "@/design/components";
import {
  gregorianLabel,
  hijriLabel,
  iso,
  mondayOffset,
  weekdays,
  type CalendarRow,
} from "./data";

export function MonthGrid({
  rows,
  selected,
  today,
  onSelect,
}: {
  rows: CalendarRow[];
  selected: number;
  today: string;
  onSelect: (day: number) => void;
}) {
  const buttons = useRef(new Map<number, HTMLButtonElement>());
  const first = rows[0];
  if (!first) return null;
  const offset = mondayOffset(first.gregorian);
  const cells = Math.ceil((offset + rows.length) / 7) * 7;

  function move(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const column = (offset + day - 1) % 7;
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -column,
      End: 6 - column,
    };
    const change = delta[event.key];
    if (change === undefined) return;
    event.preventDefault();
    const next = Math.max(1, Math.min(rows.length, day + change));
    onSelect(next);
    buttons.current.get(next)?.focus();
  }

  return (
    <table className="ic-grid" aria-label="Hijri month dates">
      <thead>
        <tr>
          {weekdays.map((day) => (
            <th key={day} scope="col">
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: cells / 7 }, (_, week) => (
          <tr key={week}>
            {Array.from({ length: 7 }, (_, column) => {
              const index = week * 7 + column - offset;
              const row = rows[index];
              if (!row) return <td key={column} />;
              const day = row.hijri.date.day;
              const current = iso(row.gregorian) === today;
              return (
                <td key={column}>
                  <Button
                    ref={(node) => {
                      if (node) buttons.current.set(day, node);
                      else buttons.current.delete(day);
                    }}
                    variant="ghost"
                    className="ic-day"
                    aria-label={
                      hijriLabel(row.hijri.date) +
                      ", " +
                      gregorianLabel(row.gregorian) +
                      (row.events.length
                        ? ", " +
                          row.events.map((event) => event.name).join(", ")
                        : "")
                    }
                    aria-current={current ? "date" : undefined}
                    aria-pressed={selected === day}
                    tabIndex={selected === day ? 0 : -1}
                    onClick={() => onSelect(day)}
                    onKeyDown={(event) => move(event, day)}
                  >
                    {selected === day && (
                      <i className="ic-selected-mark" aria-hidden="true">
                        ✓
                      </i>
                    )}
                    <strong>{day}</strong>
                    <span>{gregorianLabel(row.gregorian, true)}</span>
                    {row.events.length > 0 && (
                      <i className="ic-event-dot" aria-hidden="true" />
                    )}
                  </Button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
