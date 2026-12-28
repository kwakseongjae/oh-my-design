/** A text with its addresses in the accent colour, so a reader sees where it leads. They are part of the text, not links. */
export function Linked({ text, on = true }: { text: string; on?: boolean }) {
  return on ? text.split(/(https?:\/\/[^\s",]+)/).map((part, i) => (i % 2 ? <u key={i}>{part}</u> : part)) : text;
}
