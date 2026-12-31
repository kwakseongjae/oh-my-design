"use client";

/**
 * The gallery of screens: one kind at a time, across every service, on one device (owner-approved mock-up, 2026-12-31).
 * A tile opens its service's screens page at that screen. The choice lives in the address (?type=detail&device=desktop),
 * so a view can be linked; the bare address is the canonical page and what the server renders.
 */
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { usePick } from "@/components/kit/use-pick";
import { defaultFilter, filterFor, filterQuery, kindsOn, parseFilter, screensPageHref, smallSrc, tilesOf, type Filter, type GalleryModel } from "@/lib/screens/gallery";
import { GALLERY_COPY, type ScreensLocale } from "./copy";
import { ScreensNotice } from "./notice";
import { FRAME } from "./service-card";

/** The tiles of the first screenful load at once, the rest when they come near. */
const FIRST = { mobile: 4, desktop: 2 };

export function ScreensGallery({ model, locale }: { model: GalleryModel; locale: ScreensLocale }) {
  const t = GALLERY_COPY[locale];
  const [filter, setFilter] = useState<Filter>(() => defaultFilter(model));

  // Read after mount (the server renders the bare page) and on back and forward.
  useEffect(() => {
    const sync = () => setFilter(parseFilter(window.location.search, model));
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [model]);

  const show = (next: Filter) => {
    setFilter(next);
    const query = filterQuery(next, model);
    window.history.replaceState(window.history.state, "", window.location.pathname + (query && `?${query}`));
  };

  const { device, type } = filter;
  const types = useMemo(() => kindsOn(model, device), [model, device]);
  const tiles = useMemo(() => tilesOf(model, filter), [model, filter]);
  const kinds = usePick(types.length, 0, (i) => show({ device, type: types[i].type }), types.findIndex((o) => o.type === type));
  const devices = usePick(model.devices.length, 0, (i) => show(filterFor(model, model.devices[i], type)), model.devices.indexOf(device));
  const frame = FRAME[device];

  return (
    <div className="kit-w kit-end">
      <div className="sg-head">
        <h1>{t.h1}</h1>
        <p>{t.lede(model.services.length, model.shots.length)}</p>
      </div>
      <div className="sg-bar">
        <div className="kit-chips" {...kinds.group} aria-label={t.type}>
          {types.map((o, i) => <button key={o.type} className="kit-pick" {...kinds.option(i)}>{t.typeName(o.type)}<small>{o.count}</small></button>)}
        </div>
        {model.devices.length > 1 ? (
          <div className="sg-devices" {...devices.group} aria-label={t.device}>
            {model.devices.map((d, i) => <button key={d} {...devices.option(i)}>{t.deviceName[d]}</button>)}
          </div>
        ) : null}
      </div>
      <ul className="kit-panel sg-wall" data-device={device}>
        {tiles.map(({ service, shot, still }, i) => (
          <li key={`${service.slug}/${shot.key}`}>
            <Link className="kit-card sg-tile" href={screensPageHref(service, device, shot.key)} prefetch={false}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a still from the image store, through our own path */}
              <img src={smallSrc(still)} alt={shot.title} lang="ko" width={frame.w} height={frame.h} loading={i < FIRST[device] ? "eager" : "lazy"} decoding={i < FIRST[device] ? undefined : "async"} />
              <span><BrandLogo logo={service.logo} className="sg-logo" />{service.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      {model.published ? <ScreensNotice t={t.notice} scope="gallery" shot={model.shot} signedOut={model.signedOut} className="kit-note sg-note" /> : null}
    </div>
  );
}
