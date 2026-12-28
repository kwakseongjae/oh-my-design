/** The languages the pages of cards exist in, and where the connect page is in each. */
export type PageLocale = "en" | "ko";
export const CONNECT_PATH: Record<PageLocale, string> = { en: "/connect", ko: "/ko/connect" };
