"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Smooth wheel and trackpad scrolling (Lenis). Native scrolling stays for
 * keyboard, touch and screen readers, and it is off with reduced motion.
 * Inner scroll boxes opt out with data-lenis-prevent.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
