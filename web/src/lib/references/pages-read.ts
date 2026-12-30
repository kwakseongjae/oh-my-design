/** An address made up to see how a site answers for a page it does not have. It is on record as a check; nothing was read there. */
const CONTROL = /\/zz-this-does-not-exist/;

/** The recorded addresses somebody read something at, each once however often it was read: what a page may link to or cite. */
export const pagesRead = (records: readonly { readonly url: string }[] = []): string[] => [...new Set(records.map(({ url }) => url))].filter((url) => !CONTROL.test(url));
