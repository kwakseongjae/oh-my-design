/**
 * The /screens gallery, the service screens pages and the landing's screens wall: the shape the server hands the
 * client (gallery.server.ts fills it) and the pure rules they draw by. No fs and no registry here: the client imports
 * this file.
 *
 * The gallery is one kind of screen at a time, across every service (owner, 2026-12-31: by kind of screen, not by
 * service): a tile is one screen, and opens its service's screens page (/screens/<id>) at that screen. The device decides
 * which stills are shown; a type nobody has on a device is not offered there.
 *
 * What a screen is, everywhere it is counted in a sentence: one screen key of one service with at least one still at any
 * width, which is one card on the item page's tab. Beside a type the count is the tiles it shows.
 */

import { DEVICES, deviceOf, stillOn, type Device, type ScreenCard, type ScreenStill } from "./model";
import { NOT_FOUND_TYPE, OTHER_TYPE, typeFromParam, typeParam } from "./screen-types";

export { DEVICES, deviceOf, stillOn, type Device };

/** One screen of one service as the gallery and the wall draw it. Only screens with a still: blocked and withheld
 *  ones never get here. */
export interface GalleryShot {
  slug: string;
  key: string;
  type: string;
  title: string;
  state: string | null;
  /** Widest first; a screen shot at one width only has one. */
  stills: ScreenStill[];
}

/** A logo as components/brand-logo.tsx draws it (resolved on the server, archive-rows.server.ts markFor). */
export interface GalleryLogo {
  src: string;
  kind: "svg" | "icon" | "favicon";
  dark?: boolean;
}

export interface GalleryService {
  slug: string;
  /** The registry's name (English page) or displayName (Korean page). */
  name: string;
  /** Its item page (DESIGN.md) in this language where there is one (lib/i18n/ko-detail.ts), else the English one. */
  href: string;
  /** Its screens page in this language: /screens/<id> or /ko/screens/<id> (every service with screens has both). */
  screensHref: string;
  /** The registry's country code, or null. */
  country: string | null;
  /** The registry's category slug, or null when it has none (then no category is shown). */
  category: string | null;
  /** The category's name in this language, or null. */
  categoryName: string | null;
  logo: GalleryLogo | null;
  /** Screens with a still, any width (see the definition at the top). */
  count: number;
  /** Devices it has stills on, mobile first. */
  devices: Device[];
}

export interface GalleryModel {
  /** In gallery order (orderServices). */
  services: GalleryService[];
  /** Service by service in that order, each in its walk's order. */
  shots: GalleryShot[];
  /** Shooting dates, earliest and latest (the same day when every walk ran on one), or null. */
  shot: { from: string; to: string } | null;
  /** Every walk ran signed out. */
  signedOut: boolean;
  /** Devices with at least one still, mobile first. */
  devices: Device[];
  /** The site publishes screens: the page adds its rights and takedown lines. */
  published: boolean;
}

/** The services in gallery order: those with an app as well as the web first, then by name in the page's language. */
export function orderServices<T extends { name: string; platform: string | null }>(services: T[], locale: string): T[] {
  const coll = new Intl.Collator(locale);
  const rank = (s: T) => (s.platform === "both" ? 0 : 1);
  return [...services].sort((a, b) => rank(a) - rank(b) || coll.compare(a.name, b.name));
}

/** What an image of a card, a tile or the wall loads: the small rendition when there is one, else the still. */
export const smallSrc = (still: ScreenStill): string => still.thumb ?? still.still;

/** The device a set of devices opens on: mobile where there are mobile stills. */
export const defaultDevice = (devices: readonly Device[]): Device => (devices.includes("mobile") ? "mobile" : (devices[0] ?? "mobile"));

/**
 * A service's screens page on a device, at a screen when `key` is given (the page opens that screen's large view).
 * The device goes in the query only when it is not the one the page opens on anyway.
 */
export function screensPageHref(service: Pick<GalleryService, "screensHref" | "devices">, device: Device, key?: string): string {
  const q = device === defaultDevice(service.devices) ? "" : `?device=${device}`;
  return `${service.screensHref}${q}${key ? `#${key}` : ""}`;
}

// ---- what is shown ----------------------------------------------------------------------------------------------

export interface Filter {
  device: Device;
  /** One of the kinds (KINDS); null only when there is nothing to show. */
  type: string | null;
}

/** The kinds the gallery is browsed by, in its order (owner-approved mock-up, 2026-12-31); every other type stands under 「기타」. */
const KINDS = ["홈", "목록", "상세", "카테고리", "검색", "로그인", "이벤트", "고객센터", NOT_FOUND_TYPE, OTHER_TYPE];
const kindOf = (type: string): string => (type === "검색 결과" ? "검색" : KINDS.includes(type) ? type : OTHER_TYPE);

/** The kinds a device has screens of, and how many. */
export function kindsOn(model: Pick<GalleryModel, "shots">, device: Device): { type: string; count: number }[] {
  return KINDS.map((type) => ({ type, count: model.shots.filter((s) => kindOf(s.type) === type && stillOn(s, device)).length })).filter((k) => k.count);
}

/** A kind on a device: the one asked for where the device has it, else the device's first. */
export function filterFor(model: Pick<GalleryModel, "shots">, device: Device, type: string | null = null): Filter {
  const types = kindsOn(model, device).map((k) => k.type);
  return { device, type: type && types.includes(type) ? type : (types[0] ?? null) };
}

/** What the bare address shows, the canonical page. */
export const defaultFilter = (model: Pick<GalleryModel, "devices" | "shots">): Filter => filterFor(model, defaultDevice(model.devices));

/** The view an address names. Anything it does not know falls back to the default. */
export function parseFilter(query: string, model: Pick<GalleryModel, "devices" | "shots">): Filter {
  const q = new URLSearchParams(query);
  const device = model.devices.find((d) => d === q.get("device")) ?? defaultDevice(model.devices);
  const type = typeFromParam(q.get("type"), [...KINDS, ...model.shots.map((s) => s.type)]);
  return filterFor(model, device, type && kindOf(type));
}

/** The query that names a view, without "?"; empty for the default one, so the canonical address stays bare. */
export function filterQuery(filter: Filter, model: Pick<GalleryModel, "devices" | "shots">): string {
  const q = new URLSearchParams(), base = defaultFilter(model);
  if (filter.device !== base.device) q.set("device", filter.device);
  if (filter.type && filter.type !== base.type) q.set("type", typeParam(filter.type));
  return q.toString();
}

export interface Tile {
  service: GalleryService;
  shot: GalleryShot;
  still: ScreenStill;
}

/** One tile per screen of the kind on the device: services in gallery order, each in its walk's order. */
export function tilesOf(model: Pick<GalleryModel, "services" | "shots">, { device, type }: Filter): Tile[] {
  return model.services.flatMap((service) =>
    model.shots.flatMap((shot) => {
      const still = shot.slug === service.slug && kindOf(shot.type) === type ? stillOn(shot, device) : null;
      return still ? [{ service, shot, still }] : [];
    }),
  );
}

// ---- a service's card --------------------------------------------------------------------------------------------

/** The screen types a card prefers, in order: home, then a list, then a detail (owner brief, 2026-11-22). */
const PREFERRED = ["홈", "목록", "상세", "검색 결과"];
const isStateScreen = (s: Pick<GalleryShot, "type" | "state">) => s.state !== null || s.type === "오류";

/**
 * The stills a card shows for one service on one device. Mobile: three, a home, then a list, then a detail, each
 * the first of its type in the walk's order; then the walk's other screens, and state screens (an empty search, a
 * missing page) only when nothing else is left. Desktop: one, the home or else the first screen there is. Three desktop
 * stills side by side on a card a third of the page wide would each be about 120px wide, too small to read.
 */
export function cardPicks<T extends Pick<GalleryShot, "type" | "state" | "stills">>(shots: T[], device: Device): { shot: T; still: ScreenStill }[] {
  const here = shots.filter((s) => stillOn(s, device));
  const n = device === "mobile" ? 3 : 1;
  const out: T[] = [];
  for (const type of PREFERRED) {
    const s = here.find((x) => x.type === type && !isStateScreen(x) && !out.includes(x));
    if (s) out.push(s);
  }
  for (const s of here) if (!isStateScreen(s) && !out.includes(s)) out.push(s);
  for (const s of here) if (!out.includes(s)) out.push(s);
  return out.slice(0, n).map((shot) => ({ shot, still: stillOn(shot, device)! }));
}

export interface ServiceCard {
  service: GalleryService;
  picks: { shot: GalleryShot; still: ScreenStill }[];
}

/**
 * The services a screens page suggests at its foot: those in the same category first, then the rest, each group in
 * gallery order, never the page's own service. The page keeps the first few with stills on the device it shows.
 */
export function similarServices(model: Pick<GalleryModel, "services">, slug: string): GalleryService[] {
  const self = model.services.find((s) => s.slug === slug);
  const others = model.services.filter((s) => s.slug !== slug);
  if (!self?.category) return others;
  return [...others.filter((s) => s.category === self.category), ...others.filter((s) => s.category !== self.category)];
}

/** One service's screens page: the service as the gallery names it, every card of its walk (blocked ones included,
 *  which say so; withheld ones never reach here), and the services it suggests with their shots. */
export interface ServiceScreensModel {
  service: GalleryService;
  /** Its name on the other language's page as well, for the downloads' README (both languages in one file). */
  names: { en: string; ko: string };
  cards: ScreenCard[];
  shot: string | null;
  signedOut: boolean;
  published: boolean;
  /** Same category first, then the rest (gallery.ts similarServices), with the shots their cards draw from. */
  similar: { service: GalleryService; shots: GalleryShot[] }[];
}

// ---- the landing wall -------------------------------------------------------------------------------------------
