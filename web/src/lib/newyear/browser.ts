/** Which browser the page is in, as far as saving and sharing a picture differ. */

export type App = "kakaotalk" | "instagram" | "threads" | "facebook" | "line" | "naver" | "x" | "other";
export interface Browser {
  /** The app whose own browser this is. */
  app: App | null;
  system: "ios" | "android" | "other";
}

const APPS: readonly [App, RegExp][] = [
  ["kakaotalk", /KAKAOTALK/i], ["instagram", /Instagram/], ["threads", /Barcelona/], ["facebook", /FBAN|FBAV|FB_IAB/], ["line", /\bLine\//], ["naver", /NAVER\(|DaumApps/], ["x", /Twitter/],
];

export function browserOf(userAgent: string, touchPoints = 0): Browser {
  // An iPad says it is a Mac, but no Mac has a screen to touch.
  const system = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1) ? "ios" : /Android/.test(userAgent) ? "android" : "other";
  const named = APPS.find(([, sign]) => sign.test(userAgent))?.[0];
  // An app that does not say its name: Android marks its web view, and on an iPhone only a real browser calls itself Safari.
  const unnamed = (system === "android" && /; wv\)/.test(userAgent)) || (system === "ios" && !/Safari\//.test(userAgent));
  return { app: named ?? (unnamed ? "other" : null), system };
}

/** How each app is asked to open an address in the phone's own browser. None of them promises it, so the address can always be copied too. */
export function outsideOf({ app, system }: Browser, address: string): string | null {
  const encoded = encodeURIComponent(address);
  if (app === "kakaotalk") return `kakaotalk://web/openExternal?url=${encoded}`;
  if (app === "line") return `${address}${address.includes("?") ? "&" : "?"}openExternalBrowser=1`;
  if (!app) return null;
  if (system === "android") return `intent://${address.replace(/^https?:\/\//, "")}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encoded};end`;
  if (app === "instagram") return `instagram://extbrowser/?url=${encoded}`;
  if (app === "threads") return `barcelona://extbrowser/?url=${encoded}`;
  return null;
}

/** A download goes to the pictures only on Android and computers; an iPhone puts it among its files, and an app's own browser often drops it. */
export const savesByFile = ({ app, system }: Browser): boolean => !app && system !== "ios";
