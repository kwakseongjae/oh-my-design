import { Noto_Sans_JP } from "next/font/google";
import { RootDocument } from "@/components/root-document";
import { siteMetadata, siteViewport } from "@/lib/site-metadata";
import { geistMono, geistSans } from "../fonts";
import "../globals.css";
// The Japanese edition's typesetting (bp-ja on a post); the index's lives in blog-home.css.
import "@/components/blog/post-ja.css";

/**
 * Root layout for the Japanese blog: /blog/ja and /blog/ja/<slug> (on the blog host, /ja and
 * /ja/<slug>). A root layout is the only place that can say <html lang="ja">, which Chrome also needs
 * for word-break: auto-phrase (docs/drafts/kana/references/rules.md JT-14, JT-25).
 *
 * Not app/(ja), whose layout belongs to the Japanese landing. Same face, Noto Sans JP (SIL OFL 1.1,
 * self-hosted by next/font as unicode-range slices, kanji included: `subsets` only chooses what is
 * preloaded, and preload is off), under the same variable, so --sq-f-ja resolves to it in the
 * shared header and footer too. Wanted Sans, the Korean blog's face, has no kanji, so it is not
 * loaded here. display is "swap" rather than the landing's "optional": a reader of a long article
 * should get the Japanese face on the first view, not the platform's for the whole of it.
 *
 * Moving between this layout and (blog-ko) or (en) is a full page load: only the language switch
 * and links out to the main site cross it.
 */
const notoJP = Noto_Sans_JP({
  weight: "variable",
  subsets: ["latin"],
  variable: "--font-noto-jp",
  display: "swap",
  preload: false,
});

export const viewport = siteViewport;
export const metadata = siteMetadata;

export default function JapaneseBlogRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootDocument lang="ja" className={`${notoJP.variable} ${geistSans.variable} ${geistMono.variable}`}>
      {children}
    </RootDocument>
  );
}
