import { ImageResponse } from "next/og";
import { NextRequest, NextResponse } from "next/server";
import { loadReference } from "@/lib/references/repository.server";
import { getReferenceEnglishEditorial } from "@/lib/references/editorial";
import { siteName } from "@/lib/i18n/display-name";
import { leadColor } from "@/lib/lead-color";
import { daysOf, isoDays } from "@/lib/references/read-days.server";

/**
 * /og/reference?id=<id>[&artifact=evolution] — the share card for a catalog
 * item page. It lived under /api/og/ until 2026-10-14; robots.txt disallows
 * /api/ for every crawler and share-card fetchers (Twitterbot,
 * facebookexternalhit, Slackbot) honour that, so the cards never rendered.
 * next.config.ts 308s the old path here.
 */

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const loaded = loadReference(id);
  if (!loaded) return new NextResponse("Reference not found", { status: 404 });

  const editorial = getReferenceEnglishEditorial(id);
  const evolution = request.nextUrl.searchParams.get("artifact") === "evolution" && editorial
    ? editorial.evolution[0]
    : null;
  // Only the colours the page shows, and the main one only where the file names it (lib/lead-color.ts).
  const recorded = Object.entries(loaded.ast?.tokens.colors ?? {}).filter(([, value]) => value.origin === "frontmatter" && value.confidence === "high").map(([name, { value }]) => ({ name, value }));
  const colors = [...new Set(recorded.map((c) => c.value))].slice(0, 6);
  const authored = Object.keys(loaded.entry.tokens?.colors ?? {});
  const lead = leadColor([...recorded].sort((a, b) => authored.indexOf(a.name) - authored.indexOf(b.name)))?.value;
  // Hangul display names only on the Korean page's card (?lang=ko); English everywhere else.
  const name = editorial?.name ?? siteName(loaded.entry, request.nextUrl.searchParams.get("lang") === "ko" ? "ko" : "en");
  // Beside it stands how many claims there are, so it covers all of them.
  const days = daysOf(id);
  // 104 holds none: its card is its name.
  const values = loaded.entry.tokens !== undefined;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#fdfcff",
          color: "#16161d",
          fontFamily: "Geist, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {lead ? <div style={{ display: "flex", width: 18, height: 18, borderRadius: 9999, background: lead }} /> : null}
            <div style={{ display: "flex", fontSize: 22, fontWeight: 600, letterSpacing: "0.06em", color: "#7c5cfc" }}>
              {values ? "OH-MY-DESIGN / VERIFIED REFERENCE" : "OH-MY-DESIGN"}
            </div>
          </div>
          {days ? (
            <div style={{ display: "flex", fontSize: 21, color: "#6f6d78" }}>CHECKED {isoDays(days, " TO ")}</div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1 }}>
            {name} DESIGN.md
          </div>
          {values ? (
            <div style={{ display: "flex", fontSize: 30, color: "#6f6d78" }}>
              {evolution ? "Previous snapshot → Verified v2" : "Canonical colors, typography, components, and evidence"}
            </div>
          ) : null}
          {evolution ? (
            <div style={{ display: "flex", gap: 14, alignItems: "stretch", marginTop: 8 }}>
              <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: 9, padding: "18px 20px", borderRadius: 14, background: "#f3f1f7", border: "1px solid #e5e3ea" }}>
                <div style={{ display: "flex", fontSize: 15, color: "#6f6d78" }}>PREVIOUS SNAPSHOT</div>
                <div style={{ display: "flex", fontSize: 24, fontWeight: 600 }}>{evolution.before}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", fontSize: 28, color: "#7c5cfc" }}>→</div>
              <div style={{ display: "flex", flex: 1, flexDirection: "column", gap: 9, padding: "18px 20px", borderRadius: 14, background: "#f0ecff", border: "1px solid #cfc5ff" }}>
                <div style={{ display: "flex", fontSize: 15, color: "#7c5cfc" }}>VERIFIED V2</div>
                <div style={{ display: "flex", fontSize: 24, fontWeight: 600 }}>{evolution.after}</div>
              </div>
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 32 }}>
          <div style={{ display: values ? "flex" : "none", gap: 26, fontSize: 21, color: "#6f6d78" }}>
            <div style={{ display: "flex" }}>{loaded.quality.evidenceClaimCount}/{loaded.quality.claimCount} CLAIMS</div>
            {loaded.quality.sourceCount > 0 ? <div style={{ display: "flex" }}>{loaded.quality.sourceCount} SOURCES</div> : null}
            {loaded.quality.surfaceCount > 0 ? <div style={{ display: "flex" }}>{loaded.quality.surfaceCount} SURFACES</div> : null}
            <div style={{ display: "flex" }}>{loaded.quality.conflictCount} CONFLICTS</div>
          </div>
          {colors.length > 0 ? (
            <div style={{ display: "flex", gap: 7 }}>
              {colors.map((color) => (
                <div key={color} style={{ display: "flex", width: 48, height: 48, borderRadius: 10, background: color, border: "1px solid #e5e3ea" }} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
