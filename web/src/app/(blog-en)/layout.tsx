import { RootDocument } from "@/components/root-document";
import { siteMetadata, siteViewport } from "@/lib/site-metadata";
import { geistMono, geistSans } from "../fonts";
import "../globals.css";

export const viewport = siteViewport;
export const metadata = siteMetadata;

// Keep the blog graph static on both hosts without reading request headers.
export default function EnglishBlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument blog lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      {children}
    </RootDocument>
  );
}
