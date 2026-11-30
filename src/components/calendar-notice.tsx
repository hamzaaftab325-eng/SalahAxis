import { calendarNotice } from "@/domain/calendar";

export function CalendarNotice() {
  return (
    <aside className="calendar-notice" aria-labelledby="calendar-notice-title">
      <h2 id="calendar-notice-title">{calendarNotice.title}</h2>
      <p>{calendarNotice.body}</p>
    </aside>
  );
}
