import { useId } from "react";

import { formatDollars, progress, type HousePlan } from "../lib/plan";

// The house outline in a 200×200 box: roof peak at the top, floor at the bottom.
const BOX = 200;
const TOP = 16;
const FLOOR = 188;

/** Where the fill can move, as CSS insets of the drawing, so a control can sit exactly on it. */
export const FILL_INSETS = {
  top: `${(TOP / BOX) * 100}%`,
  bottom: `${((BOX - FLOOR) / BOX) * 100}%`,
};
const OUTLINE = `M100 ${TOP} L186 92 L166 92 L166 ${FLOOR} L34 ${FLOOR} L34 92 L14 92 Z`;
// More lines than this would just be a texture.
const MAX_STEPS = 40;

function levelY(share: number): number {
  return FLOOR - share * (FLOOR - TOP);
}

/**
 * A house that fills up from the floor as savings grow. Dashed lines mark where each
 * future monthly contribution brings the level.
 */
export function HouseMeter({ plan }: { plan: HousePlan }) {
  const clipId = useId();
  const share = progress(plan);

  const steps: number[] = [];
  if (plan.monthly > 0 && plan.goal > 0) {
    for (let amount = plan.saved + plan.monthly; amount < plan.goal; amount += plan.monthly) {
      if (steps.length === MAX_STEPS) break;
      steps.push(levelY(amount / plan.goal));
    }
  }

  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`House ${Math.round(share * 100)}% full: ${formatDollars(plan.saved)} of ${formatDollars(plan.goal)}`}
      className="block h-auto w-full text-foreground"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={OUTLINE} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y={TOP} width="200" height={FLOOR - TOP} className="fill-app-teal/10" />
        {/* Scaled from the floor rather than resized: Chrome can stall CSS transitions
            of SVG y/height, while transforms animate reliably. */}
        <rect
          x="0"
          y={TOP}
          width="200"
          height={FLOOR - TOP}
          style={{ transform: `scaleY(${share})` }}
          className="origin-bottom fill-app-teal transition-transform duration-150 ease-out [transform-box:fill-box] motion-reduce:transition-none"
        />
        {steps.map((y) => (
          <line
            key={y}
            x1="0"
            x2="200"
            y1={y}
            y2={y}
            strokeDasharray="3 4"
            strokeWidth="0.75"
            className="stroke-app-teal/50"
          />
        ))}
      </g>

      <path d={OUTLINE} fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      {/* Door, so the shape reads as a house. */}
      <path
        d={`M88 ${FLOOR} V150 a12 12 0 0 1 24 0 V${FLOOR}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-60"
      />
    </svg>
  );
}
