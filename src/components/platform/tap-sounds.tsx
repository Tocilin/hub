"use client";

import { useEffect } from "react";

import { playTapSound } from "@/lib/tap-sound";

/**
 * Plays the tap sound when anything marked `data-tap-sound` is pressed. One listener for
 * the whole page, so the marked links can stay server components.
 */
export function TapSounds() {
  useEffect(() => {
    const onPress = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("[data-tap-sound]")) {
        playTapSound();
      }
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, []);
  return null;
}
