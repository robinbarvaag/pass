import type { LocalDateTime, TimeWindow } from "./types";

// Local Norwegian wall-clock time as minutes since 1970-01-01 00:00 *local*. The arithmetic runs
// in UTC on purpose: it never sees a time zone, so a server in any zone gives the same answer.
// Passing times are estimates to the minute; a DST switch during a drive is ignored.

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isLocalDate(value: string): boolean {
  const m = DATE.exec(value);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCDate() === Number(m[3]) && d.getUTCMonth() === Number(m[2]) - 1;
}

export function isLocalTime(value: string): boolean {
  return TIME.test(value);
}

/** Minutes after midnight for «HH:MM». */
export function minutesOfDay(time: string): number {
  const m = TIME.exec(time);
  if (!m) throw new Error(`Ugyldig klokkeslett: ${time}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

export function toMinutes({ date, time }: LocalDateTime): number {
  const m = DATE.exec(date);
  if (!m || !isLocalDate(date)) throw new Error(`Ugyldig dato: ${date}`);
  const day = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 60_000;
  return day + minutesOfDay(time);
}

const pad = (n: number) => String(n).padStart(2, "0");

export function fromMinutes(total: number): LocalDateTime {
  const d = new Date(Math.round(total) * 60_000);
  return {
    date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
  };
}

/** 1 = Monday … 7 = Sunday (ISO). */
export function isoWeekday(date: string): number {
  const d = new Date(toMinutes({ date, time: "00:00" }) * 60_000);
  return d.getUTCDay() === 0 ? 7 : d.getUTCDay();
}

export function inWindow(time: string, window: TimeWindow): boolean {
  const t = minutesOfDay(time);
  return t >= minutesOfDay(window.from) && t <= minutesOfDay(window.to);
}
