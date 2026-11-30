import {
  BookOpen,
  Car,
  Coffee,
  Droplets,
  Dumbbell,
  Footprints,
  House,
  Laptop,
  type LucideIcon,
  Moon,
  Sofa,
  SquareActivity,
  Sunrise,
  Utensils,
} from "lucide-react";

export type RoutineItem = {
  /** 24-hour "H:MM". */
  time: string;
  icon: LucideIcon;
  title: string;
  note?: string;
};

export type RoutineSection = { title: string; items: readonly RoutineItem[] };

/** The weekday routine. Edit here to change it. */
export const WEEKDAY_ROUTINE: readonly RoutineSection[] = [
  {
    title: "Утро",
    items: [
      { time: "5:15", icon: Sunrise, title: "Подъём, туалет, вода" },
      {
        time: "5:20",
        icon: SquareActivity,
        title: "Разминка",
        note: "3 минуты · лёгкая разминка тела",
      },
      {
        time: "5:23",
        icon: Dumbbell,
        title: "Упражнения на всё тело",
        note: "15 минут · 6 упражнений",
      },
      { time: "5:38", icon: Droplets, title: "Душ", note: "10 минут" },
      { time: "5:48", icon: Coffee, title: "Одеться, кофе, собраться" },
    ],
  },
  {
    title: "Рабочий день",
    items: [
      {
        time: "6:00",
        icon: Car,
        title: "Дорога на работу",
        note: "Аудиокниги, подкасты про AI, дизайн и бизнес, английский",
      },
      { time: "7:00", icon: Laptop, title: "Работа" },
      { time: "11:30", icon: Utensils, title: "Обед", note: "30 минут" },
      { time: "12:00", icon: Laptop, title: "Работа" },
      {
        time: "15:00",
        icon: Car,
        title: "Дорога домой",
        note: "Художественные аудиокниги, музыка, отдых",
      },
    ],
  },
  {
    title: "Вечер",
    items: [
      { time: "16:00", icon: Utensils, title: "Ужин", note: "30 минут" },
      { time: "16:30", icon: House, title: "Свободное время, семья, дела" },
      {
        time: "19:00",
        icon: Footprints,
        title: "Прогулка",
        note: "30 минут · комфортный быстрый шаг",
      },
      { time: "19:30", icon: Sofa, title: "Свободное время" },
    ],
  },
  {
    title: "Подготовка ко сну",
    items: [
      { time: "20:45", icon: Droplets, title: "Вечерний душ", note: "15 минут" },
      {
        time: "21:00",
        icon: BookOpen,
        title: "Книга в кровати",
        note: "15 минут · чтение перед сном",
      },
      { time: "21:15", icon: Moon, title: "Сон", note: "Около 8 часов" },
    ],
  },
];

/** Minutes since midnight for "H:MM". */
export function minutesOf(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Each section runs until the next one starts; the last runs on to the first. "5:15–6:00". */
export function sectionRange(sections: readonly RoutineSection[], index: number): string {
  const start = sections[index]!.items[0]!.time;
  const end = sections[(index + 1) % sections.length]!.items[0]!.time;
  return `${start}–${end}`;
}

/**
 * The time of the item that's on at `now` (minutes since midnight): the last one that has
 * started. Before the first item of the day, last night's last item is still on.
 */
export function currentTime(sections: readonly RoutineSection[], now: number): string | undefined {
  const times = sections.flatMap((section) => section.items.map((item) => item.time));
  const started = times.filter((time) => minutesOf(time) <= now);
  return started.at(-1) ?? times.at(-1);
}
