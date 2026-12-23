/** Calendar date in the viewer's time zone, as YYYY-MM-DD. */
export function localDate(daysFromToday = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return date.toLocaleDateString("en-CA");
}

/** First and last day of an ISO week key such as "2026-W52". */
export function isoWeekDays(week: string): { monday: string; sunday: string } {
  const [year, number] = week.split("-W").map(Number);
  // 4 January is always in ISO week 1.
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const monday = Date.UTC(year, 0, 4 - ((jan4.getUTCDay() + 6) % 7) + (number - 1) * 7);
  const day = (offset: number) => new Date(monday + offset * 86_400_000).toISOString().slice(0, 10);
  return { monday: day(0), sunday: day(6) };
}

/** Where today falls in a goal, in a unit that suits its length: days, weeks or years. */
export function goalPosition(startDate: string, endDate: string, today = localDate()): string {
  const between = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;
  const days = between(startDate, endDate) + 1;
  const [unit, size] = days <= 14 ? ["day", 1] : days <= 366 ? ["week", 7] : ["year", 365];
  const total = Math.ceil(days / size);
  const current = Math.floor(between(startDate, today) / size) + 1;
  return `${unit} ${Math.min(Math.max(current, 0), total)} of ${total}`;
}

/** "Jan 5", with the year only when it is not the current one. */
export function shortDate(day: string, today = localDate()): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  });
}

/** "Dec 21 – Dec 27" for a goal's numbered week. */
export function weekRange(startDate: string, endDate: string, week: number): string {
  const day = (offset: number) =>
    new Date(Date.parse(startDate) + ((week - 1) * 7 + offset) * 86_400_000)
      .toISOString()
      .slice(0, 10);
  const last = day(6) < endDate ? day(6) : endDate;
  return `${shortDate(day(0))} – ${shortDate(last)}`;
}
