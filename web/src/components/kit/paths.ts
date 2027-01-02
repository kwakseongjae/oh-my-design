/** The languages the pages of trays exist in, and where the connect, components, logos, support and question pages are in each. */
export type PageLocale = "en" | "ko";
export const CONNECT_PATH: Record<PageLocale, string> = { en: "/connect", ko: "/ko/connect" };
export const COMPONENTS_PATH: Record<PageLocale, string> = { en: "/components", ko: "/ko/components" };
export const LOGOS_PATH: Record<PageLocale, string> = { en: "/logos", ko: "/ko/logos" };
export const SUPPORT_PATH: Record<PageLocale, string> = { en: "/support", ko: "/ko/support" };
export const FAQ_PATH: Record<PageLocale, string> = { en: "/faq", ko: "/ko/faq" };
