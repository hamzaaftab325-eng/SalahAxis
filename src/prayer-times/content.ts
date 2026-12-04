import { calendarNotice } from "@/domain/calendar";

export const labels = [
  {
    name: "Fajr",
    arabic: "الفجر",
    icon: "dawn",
    detail: "True dawn. Begin the day in remembrance.",
  },
  {
    name: "Sunrise",
    arabic: "الشروق",
    icon: "sunrise",
    detail: "The end of the ordinary Fajr period; not an obligatory prayer.",
  },
  {
    name: "Dhuhr",
    arabic: "الظهر",
    icon: "sun",
    detail: "After the sun passes its highest point.",
  },
  {
    name: "Asr",
    arabic: "العصر",
    icon: "afternoon",
    detail: "The afternoon prayer, using the selected shadow convention.",
  },
  {
    name: "Maghrib",
    arabic: "المغرب",
    icon: "sunset",
    detail:
      "The evening prayer, following sunset under the selected convention.",
  },
  {
    name: "Isha",
    arabic: "العشاء",
    icon: "moon",
    detail: "The night prayer, according to the selected twilight convention.",
  },
] as const;
export const extras = [
  {
    name: "Imsak",
    title: "Imsak",
    icon: "dawn",
    text: "Optional precaution before Fajr, not the prescribed beginning of the fast.",
  },
  {
    name: "Sunrise",
    title: "Sunrise",
    icon: "sunrise",
    text: "The calculated local sunrise.",
  },
  {
    name: "Sunset",
    title: "Sunset",
    icon: "sunset",
    text: "The calculated local sunset.",
  },
  {
    name: "Midnight",
    title: "Islamic midnight",
    icon: "moon",
    text: "The midpoint of the night under your selected convention.",
  },
  {
    name: "Firstthird",
    title: "First third",
    icon: "clock",
    text: "Calculated end of the first third of the night.",
  },
  {
    name: "Lastthird",
    title: "Last third",
    icon: "clock",
    text: "Calculated beginning of the last third of the night.",
  },
] as const;
export const questions = [
  [
    "What are today’s Islamic prayer times?",
    "Today’s prayer times depend on your location, timezone, date and selected calculation method. Choose your city or detect your location to view Fajr, Dhuhr, Asr, Maghrib and Isha.",
  ],
  [
    "Which prayer time calculation method should I use?",
    "Choose the convention recommended by your local masjid or trusted religious authority. Different twilight angles and other rules may affect the resulting prayer times.",
  ],
  [
    "Can I adjust prayer times for my location?",
    "Yes. Select your location, calculation method, Asr convention and other supported settings, including individual minute adjustments.",
  ],
  [
    "How are Islamic midnight and the thirds of the night calculated?",
    "The midpoint and divisions of the night are calculated using the night boundaries defined by your selected convention.",
  ],
  [
    "How does SalahAxis calculate prayer times?",
    "Our native calculation engine uses geographic coordinates, local civil time and selected prayer conventions. The results are calculated guidance, not religious certification.",
  ],
  [
    "Why do prayer times differ between websites and mosques?",
    "Twilight angles, geographical coordinates, shadow-length conventions, timezone rules, rounding and local practice may differ. Follow the timetable appropriate to your local masjid.",
  ],
  [
    "What is the difference between standard and Hanafi Asr calculations?",
    "The shadow-length thresholds differ. The Hanafi convention generally produces a later Asr time than the standard convention.",
  ],
  [
    "Is sunrise one of the five obligatory prayers?",
    "No. It is displayed as an astronomical reference and marks the ordinary end of the Fajr period.",
  ],
  [
    "Can I download my monthly timetable?",
    "Choose the dates and settings in the planner, then download the calculated schedule as CSV or print it. You can choose Save as PDF in your browser's print dialog.",
  ],
  ["Are Hijri dates confirmed?", calendarNotice.body],
] as const;

export const methodDefaults = [
  { id: "3", name: "Muslim World League" },
  { id: "1", name: "Karachi" },
  { id: "2", name: "ISNA" },
  { id: "5", name: "Egyptian" },
];
