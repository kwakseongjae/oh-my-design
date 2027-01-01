import type { Metadata } from "next";
import { motionMetadata } from "@/components/motion/metadata";
import { MotionPage } from "@/components/motion/motion-page";

/** /ko/motion: how companies' interfaces move, found by the Korean word for the feeling. In Korean only. */
export const metadata: Metadata = motionMetadata();

export default function KoreanMotion() {
  return <MotionPage />;
}
