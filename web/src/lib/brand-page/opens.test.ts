import { describe, expect, it } from "vitest";
import { firstSeen, opensAt, standsAt, type Thing } from "./opens";

/** A thing in a part 800 wide that begins at 12, as the ground of the stage leaves it on a phone. */
const PART = 800, at = (left: number, width: number, more: Partial<Thing> = {}): Thing => ({ left, width, height: 40, ...more });

describe("where a part wider than the phone opens", () => {
  it("a little before the first thing to be seen, when that comes after an empty stretch", () => {
    expect(opensAt([at(441, 40, { ink: true }), at(500, 40, { ink: true })], PART)).toBe(421);
    expect(opensAt([at(290, 20, { ink: true })], PART)).toBe(270);
  });
  it("at its left when something stands near it, or when there is nothing to be seen", () => {
    expect(opensAt([at(25, 60, { ink: true }), at(200, 40, { ink: true })], PART)).toBe(0);
    expect(opensAt([], PART)).toBe(0); expect(opensAt([at(12, 800, { paint: true })], PART)).toBe(0);
  });
  it("a ground or a line from edge to edge is nothing to be seen; an outline and a box in it are", () => {
    const words = at(300, 80, { ink: true });
    expect(firstSeen([at(12, 800, { paint: true }), words], PART)).toBe(300);
    expect(firstSeen([at(12, 800, { outline: true }), words], PART)).toBe(12);
    expect(firstSeen([at(100, 90, { paint: true }), words], PART)).toBe(100);
  });
  it("a photo is seen from its edge, a picture shown whole from where it begins in its place", () => {
    const words = at(500, 80, { ink: true });
    expect(firstSeen([at(12, 800, { height: 400, photo: { fit: "cover", ratio: 1 } }), words], PART)).toBe(12);
    expect(firstSeen([at(12, 800, { height: 400, photo: { fit: "contain", ratio: 1 } }), words], PART)).toBe(212);
    expect(firstSeen([at(12, 300, { height: 400, photo: { fit: "contain", ratio: 1 } }), words], PART)).toBe(12);
  });
});

describe("where it stands after that", () => {
  const first = () => 270;
  it("opens at the first thing once, and not where the reader has moved it already", () => {
    expect(standsAt(undefined, 0, first)).toBe(270); expect(standsAt(undefined, 120, first)).toBe(120);
  });
  it("comes back to where the reader left it, also at its left edge", () => {
    expect(standsAt(64, 0, first)).toBe(64); expect(standsAt(0, 0, first)).toBe(0);
  });
});
