/** The languages the pages of trays exist in, and where the connect page and the collection of logos are in each. */
export type PageLocale = "en" | "ko";
export const CONNECT_PATH: Record<PageLocale, string> = { en: "/connect", ko: "/ko/connect" };
export const LOGOS_PATH: Record<PageLocale, string> = { en: "/logos", ko: "/ko/logos" };
