"use client";

/** Stops every word on the page, and lets them go again (not in the approved mock-up; added 2027-01-01). A company pressed meanwhile moves once. */
import { useSyncExternalStore } from "react";
import { MOTION_COPY } from "./copy";
import { switchOff } from "./player";

export function StopAll() {
  const stopped = useSyncExternalStore(switchOff.watch, switchOff.get, () => false);
  // The label says what a press does next, so there is no pressed state beside it; a change of it is read aloud, as on a copy button.
  return <button type="button" className="kit-pill mo-stop" onClick={switchOff.flip}><span aria-live="polite">{stopped ? MOTION_COPY.go : MOTION_COPY.stop}</span></button>;
}
