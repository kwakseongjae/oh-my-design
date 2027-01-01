"use client";

/** Stops every word on the page, and lets them go again (not in the approved mock-up; added 2027-01-01). A company pressed meanwhile moves once. */
import { useSyncExternalStore } from "react";
import { switchOff } from "./player";

export const STOP_COPY = { stop: "모두 멈추기", go: "다시 움직이기" } as const;

export function StopAll() {
  const stopped = useSyncExternalStore(switchOff.watch, switchOff.get, () => false);
  return <button type="button" className="kit-pill mo-stop" aria-pressed={stopped} onClick={switchOff.flip}>{stopped ? STOP_COPY.go : STOP_COPY.stop}</button>;
}
