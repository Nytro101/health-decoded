export const weekdayLabels = ["Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat.", "Sun."] as const;

export type WeekDayState = "learned" | "missed" | "today" | "upcoming";

export type WeekDay = {
  date: string;
  label: (typeof weekdayLabels)[number];
  state: WeekDayState;
};

/** The calendar date (YYYY-MM-DD) of an instant in the learner's timezone. */
export function calendarDateIn(instant: Date, timezone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: timezone,
    year: "numeric",
  }).format(instant);
}

function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** Monday-to-Sunday dates of the week containing `today` (a YYYY-MM-DD date). */
export function learningWeekDates(today: string) {
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const monday = addDays(today, -((weekday + 6) % 7));
  return {
    monday,
    sunday: addDays(monday, 6),
    dates: weekdayLabels.map((_, i) => addDays(monday, i)),
  };
}

export function buildLearningWeek(today: string, learnedDates: ReadonlySet<string>): WeekDay[] {
  return weekdayLabels.map((label, index) => {
    const date = learningWeekDates(today).dates[index] as string;
    return {
      date,
      label,
      state: learnedDates.has(date)
        ? "learned"
        : date < today
          ? "missed"
          : date === today
            ? "today"
            : "upcoming",
    } satisfies WeekDay;
  });
}
