/** The day of a moment as the catalogue writes it: the one in Seoul, wherever this runs. */
export const dayOf = (moment) => new Date(moment).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" });
