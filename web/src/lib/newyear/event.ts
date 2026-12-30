/** When the event ends by itself, 09:00 in Seoul: eight days of 30 USD are the 240 of the whole event, so not even a lost count buys more. */
export const ENDS_AT = Date.parse("2027-01-08T09:00:00+09:00");
export const isOver = (now: Date): boolean => now.getTime() >= ENDS_AT;
