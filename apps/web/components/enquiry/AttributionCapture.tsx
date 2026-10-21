"use client";

import { useEffect } from "react";
import { captureAttribution } from "./attribution";

/** Records first-touch attribution once per session (see attribution.ts). Renders nothing. */
export function AttributionCapture() {
  useEffect(captureAttribution, []);
  return null;
}
