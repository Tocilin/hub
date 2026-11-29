import { useId } from "react";

import { formatDollars, progress, type HousePlan } from "../lib/plan";

// The house outline in a tall 200×300 box (phones have height to spare): roof peak at
// the top, floor at the bottom.
const WIDTH = 200;
const BOX = 300;
const TOP = 8;
const EAVES = 100;
const FLOOR = 292;

/** Where the fill can move, as CSS insets of the drawing, so a control can sit exactly on it. */
export const FILL_INSETS = {
  top: `${(TOP / BOX) * 100}%`,
  bottom: `${((BOX - FLOOR) / BOX) * 100}%`,
};
const OUTLINE = `M100 ${TOP} L194 ${EAVES} L172 ${EAVES} L172 ${FLOOR} L28 ${FLOOR} L28 ${EAVES} L6 ${EAVES} Z`;

/** Width / height of the drawing, for sizing its box. */
export const ASPECT_RATIO = WIDTH / BOX;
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
      viewBox={`0 0 ${WIDTH} ${BOX}`}
      role="img"
      aria-label={`House ${Math.round(share * 100)}% full: ${formatDollars(plan.saved)} of ${formatDollars(plan.goal)}`}
      className="block size-full text-foreground"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={OUTLINE} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y={TOP} width={WIDTH} height={FLOOR - TOP} className="fill-app-teal/10" />
        {/* Scaled from the floor rather than resized: Chrome can stall CSS transitions
            of SVG y/height, while transforms animate reliably. */}
        <rect
          x="0"
          y={TOP}
          width={WIDTH}
          height={FLOOR - TOP}
          style={{ transform: `scaleY(${share})` }}
          className="origin-bottom fill-app-teal transition-transform duration-150 ease-out [transform-box:fill-box] motion-reduce:transition-none"
        />
        {steps.map((y) => (
          <line
            key={y}
            x1="0"
            x2={WIDTH}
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
        d={`M86 ${FLOOR} V248 a14 14 0 0 1 28 0 V${FLOOR}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        className="opacity-60"
      />
    </svg>
  );
}
