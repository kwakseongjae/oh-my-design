/** The event is on. The page, its notice, the privacy pages and the sitemap ask this when the site is built, the API at every request: on Vercel both read the same deployment's environment. */
export const isOpen = (): boolean => process.env.NEWYEAR_OPEN === "1" && Boolean(process.env.OMD_OPENAI_API_KEY);
