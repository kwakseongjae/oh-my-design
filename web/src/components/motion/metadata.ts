import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { shareImage } from "@/lib/share-card/section";
import { MOTION_COPY, MOTION_PATH } from "./copy";

/** No other language to name: the page is in Korean only. */
export const motionMetadata = (): Metadata => pageMetadata({ ...MOTION_COPY.meta, path: MOTION_PATH, locale: "ko", image: shareImage("motion", "ko") });
