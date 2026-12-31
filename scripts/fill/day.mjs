/** The day of a moment as the catalogue writes it: the one in Seoul, wherever this runs. */
export const dayOf = (moment) => new Date(moment).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });

const MONTHS = "January February March April May June July August September October November December".split(" "), M = MONTHS.join("|"), iso = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
/** Every whole date a sentence names, as 2026-12-31, in English or in Korean. A month without a day is none. */
export const datesIn = (text) => [
  ...[...text.matchAll(/(?<!\d)\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])(?!\d)/g)].map(([day]) => day),
  ...[...text.matchAll(new RegExp(`\\b(\\d{1,2}) (${M}) (\\d{4})\\b`, "g"))].map(([, d, m, y]) => iso(y, MONTHS.indexOf(m) + 1, d)), ...[...text.matchAll(new RegExp(`\\b(${M}) (\\d{1,2}), (\\d{4})\\b`, "g"))].map(([, m, d, y]) => iso(y, MONTHS.indexOf(m) + 1, d)),
  ...[...text.matchAll(/(\d{4})년 (\d{1,2})월 (\d{1,2})일/g)].map(([, y, m, d]) => iso(y, m, d)),
];
