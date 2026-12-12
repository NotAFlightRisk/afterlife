const dates = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});
const numbers = new Intl.NumberFormat('en-GB');

/** 2016-11-24 or a Wayback 20161124093000 stamp, as 24 Nov 2016 */
export function date(day: string) {
  const digits = day.replaceAll('-', '');
  return dates.format(Date.UTC(+digits.slice(0, 4), +digits.slice(4, 6) - 1, +digits.slice(6, 8)));
}

export const count = (n: number) => numbers.format(n);

const ODDS = [[1, 3], [2, 3], ...Array.from({ length: 11 }, (_, tenths) => [tenths, 10])];

/** A share as "1 in 3" or "3 in 10", whichever's nearer, which reads easier than 34.4% */
export function odds(part: number, whole: number) {
  const off = ([some, all]: number[]) => Math.abs(part / whole - some / all);
  return ODDS.reduce((best, next) => (off(next) < off(best) ? next : best)).join(' in ');
}

export const percent = (part: number, whole: number) =>
  `${whole ? Math.round((part / whole) * 100) : 0}%`;

export function plural(n: number, one: string, many = `${one}s`) {
  return `${count(n)} ${n === 1 ? one : many}`;
}

export interface Step {
  days?: number;
  months?: number;
  years?: number;
}

/** A day moved by some days, months or years, keeping to the end of a shorter month */
export function shift(day: string, { days = 0, months = 0, years = 0 }: Step) {
  const [year, month, dayOfMonth] = day.split('-').map(Number);
  const moved = new Date(Date.UTC(year + years, month - 1 + months, 1));
  const last = new Date(Date.UTC(moved.getUTCFullYear(), moved.getUTCMonth() + 1, 0));
  moved.setUTCDate(Math.min(dayOfMonth, last.getUTCDate()) + days);
  return moved.toISOString().slice(0, 10);
}

/** The same day a few years back, with 29 Feb landing on the 28th */
export const yearsBefore = (day: string, years: number) => shift(day, { years: -years });

export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
