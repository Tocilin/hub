import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { playTapSound } from "@/lib/tap-sound";

import { TapSounds } from "./tap-sounds";

vi.mock("@/lib/tap-sound", () => ({ playTapSound: vi.fn() }));

describe("TapSounds", () => {
  afterEach(() => vi.mocked(playTapSound).mockClear());

  it("clicks when a marked element is pressed, and only then", () => {
    render(
      <>
        <TapSounds />
        <a href="/apps/day" data-tap-sound>
          <span>Day</span>
        </a>
        <button type="button">Other</button>
      </>,
    );
    fireEvent.pointerDown(screen.getByText("Day"), { button: 0 });
    expect(playTapSound).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(screen.getByText("Other"), { button: 0 });
    expect(playTapSound).toHaveBeenCalledTimes(1);
  });
});
