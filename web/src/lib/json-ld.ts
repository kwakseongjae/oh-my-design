/** Keep markup in a JSON string from ending the HTML script element. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
