"use client";

import { useEffect } from "react";

import { playTapSound } from "@/lib/tap-sound";

/**
 * Tap feedback for anything marked `data-tap-sound`: the click sound.
 * One listener for the whole page, so the marked links can stay server components.
 */
export function TapSounds() {
  useEffect(() => {
    // On `click`: phones only allow sound from a finished tap.
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("[data-tap-sound]")) {
        playTapSound();
      }
    };
    // iPhone Safari only shows :active (the pressed look) when a touch listener exists.
    const noop = () => {};
    document.addEventListener("click", onClick);
    document.addEventListener("touchstart", noop, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("touchstart", noop);
    };
  }, []);
  return null;
}
