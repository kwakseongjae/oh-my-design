/**
 * GA4 events of the New Year page (web/docs/funnel-analytics.md). Never a name, a greeting or anything of the photo:
 * only which look, and what happened.
 */
import { event } from "@/lib/gtag";
import type { Trouble } from "./ask";
import type { App } from "./browser";
import type { Look } from "./looks";

export const trackOpen = (app: App | null) => event("ny_open", { app: app ?? "browser" });
export const trackLook = (look: Look, place: "first" | "photo" | "done") => event("ny_look", { look, place });
export const trackMade = (look: Look) => event("ny_made", { look });
export const trackShare = (look: Look) => event("ny_share", { look });
/** `press`: the picture was shown to be kept by a long press; whether it was is not known. */
export const trackSave = (look: Look, how: "file" | "press") => event("ny_save", { look, how });
export const trackFail = (code: Trouble["code"] | "type", look: Look) => event("ny_fail", { code, look });
