import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "./route";

const ask = (query: string) => GET(new NextRequest(`http://localhost/og/brand?${query}`));

describe("/og/brand", () => {
  it("draws a card for a symbol, a wide wordmark, an avif file, a brand with colours only and one with a name only", async () => {
    for (const query of ["id=toss&lang=ko&v=1", "id=samsung&lang=ko&v=1", "id=airbnb&v=1", "id=ably&lang=ko&v=1", "id=discord&v=1"]) {
      const response = await ask(query);
      expect(response.status, query).toBe(200);
      expect(response.headers.get("content-type"), query).toBe("image/png");
      expect((await response.arrayBuffer()).byteLength, query).toBeGreaterThan(10_000);
    }
  }, 60_000);

  it("keeps an address without its version for a day only", async () => {
    expect((await ask("id=toss&v=1")).headers.get("cache-control")).toContain("immutable");
    expect((await ask("id=toss")).headers.get("cache-control")).toContain("s-maxage=86400");
  }, 30_000);

  it("answers 404 for a brand that is not here", async () => {
    expect((await ask("id=does-not-exist")).status).toBe(404);
  });
});
