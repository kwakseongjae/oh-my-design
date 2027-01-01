"use client";

/** Stops every word on the page, and lets them go again (not in the approved mock-up; added 2027-01-01). A company pressed meanwhile moves once. */
import { useSyncExternalStore } from "react";
import { MOTION_COPY } from "./copy";
import { switchOff } from "./player";

export function StopAll() {
  const stopped = useSyncExternalStore(switchOff.watch, switchOff.get, () => false);
  return <button type="button" className="kit-pill mo-stop" aria-pressed={stopped} onClick={switchOff.flip}>{stopped ? MOTION_COPY.go : MOTION_COPY.stop}</button>;
}
