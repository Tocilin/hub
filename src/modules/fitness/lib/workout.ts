export type Exercise = {
  name: string;
  /** Which muscles it works. */
  muscles: string;
  /** Sets and reps or time, e.g. "2 × 15". */
  dose: string;
  /** One line on how to do it right. */
  how: string;
  /** Optional picture: a path under /public, e.g. "/fitness/squat.jpg". */
  image?: string;
};

export type Workout = {
  title: string;
  summary: string;
  rest: string;
  exercises: readonly Exercise[];
};

/**
 * The morning full-body workout: no equipment, about 15 minutes. Add, remove or reorder
 * exercises here; the page shows however many there are.
 */
export const MORNING_WORKOUT: Workout = {
  title: "Утренняя тренировка",
  summary: "Всё тело · без инвентаря · около 15 минут",
  rest: "Отдых 30–45 секунд между подходами. Сделай все упражнения по очереди — это один круг, затем второй.",
  exercises: [
    {
      name: "Приседания",
      muscles: "Ноги, ягодицы",
      dose: "2 × 15",
      how: "Ноги на ширине плеч, пятки на полу, спина прямая. Опускайся, пока бёдра не станут параллельны полу.",
    },
    {
      name: "Отжимания",
      muscles: "Грудь, плечи, трицепс",
      dose: "2 × 10",
      how: "Тело — одна прямая линия от головы до пяток. Если тяжело, делай с колен.",
    },
    {
      name: "Выпады назад",
      muscles: "Ноги, ягодицы, баланс",
      dose: "2 × 10 на каждую ногу",
      how: "Шагни назад и опусти колено почти до пола. Переднее колено не выходит за носок.",
    },
    {
      name: "Ягодичный мост",
      muscles: "Ягодицы, задняя поверхность бедра, поясница",
      dose: "2 × 15",
      how: "Лёжа на спине, стопы на полу. Подними таз и сожми ягодицы наверху на секунду.",
    },
    {
      name: "Планка",
      muscles: "Пресс, мышцы кора",
      dose: "2 × 40 секунд",
      how: "Локти под плечами, живот втянут. Не проваливайся в пояснице и не поднимай таз.",
    },
    {
      name: "Супермен",
      muscles: "Спина, ягодицы",
      dose: "2 × 12",
      how: "Лёжа на животе, одновременно подними прямые руки и ноги, задержись на 2 секунды.",
    },
  ],
};
