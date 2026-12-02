import { calendarNotice } from "@/domain/calendar";

export const faq = [
  {
    q: "How does SalahAxis calculate prayer times?",
    a: "SalahAxis uses its independent astronomical calculation engine, your selected location, timezone and calculation conventions to determine daily prayer times.",
  },
  {
    q: "Why are prayer times different on different websites?",
    a: "Differences can result from coordinates, timezone rules, twilight angles, Asr conventions and rounding methods. Follow the calculation settings and timetable appropriate to your local masjid.",
  },
  {
    q: "How can I find the Qibla direction?",
    a: "Choose your location and open the calculated Qibla bearing. It is measured clockwise from true north, not a reading from your device's magnetic compass.",
  },
  {
    q: "Does SalahAxis confirm the beginning of Ramadan or Eid?",
    a: calendarNotice.body,
  },
  {
    q: "Can I use SalahAxis for my own application?",
    a: "Explore the native REST operations and structured JSON through the API explorer. Services remain within their documented engineering release scope and limits.",
  },
];
