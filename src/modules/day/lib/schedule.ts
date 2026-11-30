/** One block of the typical day. It lasts until the next block starts. */
export type DayBlock = {
  id: string;
  /** 24-hour "HH:MM". */
  startsAt: string;
  title: string;
};

const MINUTES_PER_DAY = 24 * 60;

/** Minutes since midnight for "HH:MM". */
export function minutesOf(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Minutes since midnight of a date, in the device's time zone. */
export function minutesOfDate(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function sortBlocks(blocks: readonly DayBlock[]): DayBlock[] {
  return [...blocks].sort((a, b) => minutesOf(a.startsAt) - minutesOf(b.startsAt));
}

/**
 * Index of the block that's on at `now` (minutes since midnight) in sorted blocks: the
 * last one that has started. Before the first block of the day, the last block (say,
 * sleep) is still on from last night. -1 when there are no blocks.
 */
export function currentIndex(sorted: readonly DayBlock[], now: number): number {
  if (sorted.length === 0) return -1;
  for (let index = sorted.length - 1; index >= 0; index--) {
    if (minutesOf(sorted[index]!.startsAt) <= now) return index;
  }
  return sorted.length - 1;
}

/** Minutes from `now` until `time` comes round next (0–1439). */
export function minutesUntil(time: string, now: number): number {
  return (minutesOf(time) - now + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

/** "7:00 AM", "12:30 PM". */
export function formatTime(time: string): string {
  const minutes = minutesOf(time);
  const hours = Math.floor(minutes / 60);
  const period = hours < 12 ? "AM" : "PM";
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${period}`;
}

/** "45m", "2h", "2h 30m". */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

/** A first typical day, offered when the schedule is empty. */
export const STARTER_DAY: readonly Omit<DayBlock, "id">[] = [
  { startsAt: "07:00", title: "Wake up" },
  { startsAt: "07:30", title: "Breakfast" },
  { startsAt: "09:00", title: "Work" },
  { startsAt: "13:00", title: "Lunch" },
  { startsAt: "14:00", title: "Work" },
  { startsAt: "18:30", title: "Dinner" },
  { startsAt: "19:30", title: "Family time" },
  { startsAt: "22:30", title: "Sleep" },
];
