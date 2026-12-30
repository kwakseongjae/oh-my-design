import { serializeJsonLd } from "@/lib/json-ld";

/** What a page says of itself to search engines and agents (schema.org). */
export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
