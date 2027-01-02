import { keepDrawing } from "./kept-drawings";
import { Kept } from "./kept";

/**
 * A drawing that the page carries once. What a server component puts into HTML goes to the browser twice, as HTML and again
 * as React's data, and the drawings are nearly all of this page. So only `id` is in the data (kept.tsx), and the drawing
 * itself is in the HTML, where it is there without a script, on paper and in a picture of the whole page.
 */
export function Drawing({ id, html }: { /** Another one for every drawing of this site, in each language. */ id: string; html: string }) {
  keepDrawing(id, html);
  return <Kept id={id} />;
}
