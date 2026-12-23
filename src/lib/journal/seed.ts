import { shiftDay, todayKey } from "@/lib/journal/dates";
import type { JournalData } from "@/lib/journal/types";

export function makeSeed(): JournalData {
  const now = Date.now();
  const day = (offset: number) => shiftDay(todayKey(), offset);
  let n = 0;
  const id = (prefix: string) => `${prefix}-${n++}`;
  const at = () => now - n * 1000;

  return {
    subjects: [
      { id: "sub-math", name: "Математический анализ", teacher: "Соколова", scale: 5, createdAt: at() },
      { id: "sub-eng", name: "Английский язык", teacher: "Петров", scale: 5, createdAt: at() },
      { id: "sub-hist", name: "История", teacher: "Иванова", scale: 5, createdAt: at() },
      { id: "sub-code", name: "Программирование", teacher: "Орлов", scale: 100, createdAt: at() },
      { id: "sub-pe", name: "Физическая культура", teacher: "Морозов", scale: 5, createdAt: at() },
    ],
    grades: [
      { id: id("g"), subjectId: "sub-math", value: 5, weight: 1, date: day(-12), kind: "урок", note: "", createdAt: at() },
      { id: id("g"), subjectId: "sub-math", value: 4, weight: 1, date: day(-8), kind: "домашняя", note: "Пределы", createdAt: at() },
      { id: id("g"), subjectId: "sub-math", value: 3, weight: 2, date: day(-4), kind: "контрольная", note: "Последовательности", createdAt: at() },
      { id: id("g"), subjectId: "sub-math", value: 5, weight: 1, date: day(-1), kind: "практика", note: "", createdAt: at() },
      { id: id("g"), subjectId: "sub-eng", value: 5, weight: 1, date: day(-10), kind: "урок", note: "", createdAt: at() },
      { id: id("g"), subjectId: "sub-eng", value: 4, weight: 1, date: day(-6), kind: "домашняя", note: "Эссе", createdAt: at() },
      { id: id("g"), subjectId: "sub-eng", value: 5, weight: 2, date: day(-2), kind: "зачёт", note: "Speaking", createdAt: at() },
      { id: id("g"), subjectId: "sub-hist", value: 4, weight: 1, date: day(-9), kind: "урок", note: "", createdAt: at() },
      { id: id("g"), subjectId: "sub-hist", value: 5, weight: 1, date: day(-3), kind: "практика", note: "Семинар", createdAt: at() },
      { id: id("g"), subjectId: "sub-code", value: 92, weight: 1, date: day(-11), kind: "практика", note: "Лабораторная 1", createdAt: at() },
      { id: id("g"), subjectId: "sub-code", value: 78, weight: 2, date: day(-5), kind: "контрольная", note: "Алгоритмы", createdAt: at() },
      { id: id("g"), subjectId: "sub-code", value: 88, weight: 1, date: day(0), kind: "практика", note: "Списки", createdAt: at() },
      { id: id("g"), subjectId: "sub-pe", value: 5, weight: 1, date: day(-7), kind: "урок", note: "", createdAt: at() },
      { id: id("g"), subjectId: "sub-pe", value: 5, weight: 1, date: day(-1), kind: "урок", note: "", createdAt: at() },
    ],
    rest: [
      { id: id("r"), kind: "sleep", date: day(-6), minutes: 430, title: "", note: "", quality: 3, createdAt: at() },
      { id: id("r"), kind: "sleep", date: day(-5), minutes: 390, title: "", note: "Поздно лёг", quality: 2, createdAt: at() },
      { id: id("r"), kind: "sleep", date: day(-4), minutes: 480, title: "", note: "", quality: 4, createdAt: at() },
      { id: id("r"), kind: "sleep", date: day(-3), minutes: 450, title: "", note: "", quality: 4, createdAt: at() },
      { id: id("r"), kind: "sleep", date: day(-2), minutes: 510, title: "", note: "", quality: 5, createdAt: at() },
      { id: id("r"), kind: "sleep", date: day(-1), minutes: 420, title: "", note: "", quality: 3, createdAt: at() },
      { id: id("r"), kind: "sleep", date: day(0), minutes: 460, title: "", note: "Выспался", quality: 4, createdAt: at() },
      { id: id("r"), kind: "games", date: day(-10), minutes: 200, title: "Baldur's Gate 3", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "games", date: day(-8), minutes: 140, title: "Hades", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "games", date: day(-6), minutes: 120, title: "Counter-Strike 2", note: "С друзьями", quality: null, createdAt: at() },
      { id: id("r"), kind: "games", date: day(-5), minutes: 150, title: "Stardew Valley", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "games", date: day(-3), minutes: 240, title: "Counter-Strike 2", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "games", date: day(-2), minutes: 90, title: "Hades", note: "Добил забег", quality: null, createdAt: at() },
      { id: id("r"), kind: "games", date: day(-1), minutes: 180, title: "Counter-Strike 2", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "walks", date: day(-6), minutes: 40, title: "Двор колледжа", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "walks", date: day(-4), minutes: 70, title: "Парк", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "walks", date: day(-1), minutes: 50, title: "Набережная", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "reading", date: day(-7), minutes: 30, title: "Конспект по истории", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "reading", date: day(-2), minutes: 45, title: "Сто лет одиночества", note: "", quality: null, createdAt: at() },
      { id: id("r"), kind: "cinema", date: day(-3), minutes: 130, title: "Дюна", note: "Вторая часть", quality: null, createdAt: at() },
      { id: id("r"), kind: "hobby", date: day(-5), minutes: 40, title: "Гитара", note: "Аккорды", quality: null, createdAt: at() },
    ],
    meals: [
      { id: id("m"), date: day(-1), slot: "завтрак", title: "Овсянка и чай", kcal: 380, note: "", createdAt: at() },
      { id: id("m"), date: day(-1), slot: "обед", title: "Суп и гречка с курицей", kcal: 720, note: "Столовая", createdAt: at() },
      { id: id("m"), date: day(-1), slot: "ужин", title: "Омлет и салат", kcal: 450, note: "", createdAt: at() },
      { id: id("m"), date: day(0), slot: "завтрак", title: "Творог и кофе", kcal: 320, note: "", createdAt: at() },
      { id: id("m"), date: day(0), slot: "обед", title: "Паста с овощами", kcal: 640, note: "", createdAt: at() },
      { id: id("m"), date: day(0), slot: "перекус", title: "Яблоко", kcal: 80, note: "", createdAt: at() },
    ],
    water: [
      { date: day(-2), glasses: 6 },
      { date: day(-1), glasses: 8 },
      { date: day(0), glasses: 5 },
    ],
    moods: [
      { date: day(-6), mood: 3, energy: 3, workoutMin: 0, note: "" },
      { date: day(-5), mood: 2, energy: 2, workoutMin: 0, note: "Мало спал" },
      { date: day(-4), mood: 4, energy: 4, workoutMin: 40, note: "Пробежка" },
      { date: day(-3), mood: 4, energy: 3, workoutMin: 0, note: "" },
      { date: day(-2), mood: 5, energy: 4, workoutMin: 0, note: "" },
      { date: day(-1), mood: 3, energy: 3, workoutMin: 20, note: "Растяжка" },
      { date: day(0), mood: 4, energy: 4, workoutMin: 0, note: "" },
    ],
    notes: [
      {
        id: id("n"),
        title: "Список к сессии",
        body: "Матан: пределы и непрерывность.\nАнглийский: эссе сдать до пятницы.\nПрограммирование: доделать лабораторную про списки.",
        pinned: true,
        updatedAt: at(),
      },
      {
        id: id("n"),
        title: "Идея для проекта",
        body: "Небольшой трекер привычек для группы. Начать с календаря и оценок, без лишних экранов.",
        pinned: false,
        updatedAt: at(),
      },
      {
        id: id("n"),
        title: "Купить",
        body: "Тетрадь в клетку, чёрные ручки, кофе в зёрнах.",
        pinned: false,
        updatedAt: at(),
      },
    ],
    marks: [
      { id: id("k"), date: day(-2), title: "Собрание группы", body: "Обсудили практику. Староста собрала явки.", createdAt: at() },
      { id: id("k"), date: day(3), title: "Зачёт по матану", body: "Аудитория 214, взять конспект и калькулятор.", createdAt: at() },
      { id: id("k"), date: day(0), title: "Дежурство в читальном", body: "С 16:00 до 18:00.", createdAt: at() },
    ],
    tasks: [
      { id: id("t"), date: day(-1), title: "Разобрать конспект матана", done: false, createdAt: at() },
      { id: id("t"), date: day(0), title: "Сдать конспект по истории", done: true, createdAt: at() },
      { id: id("t"), date: day(0), title: "Повторить пределы", done: false, createdAt: at() },
      { id: id("t"), date: day(0), title: "Прогулка вечером", done: false, createdAt: at() },
      { id: id("t"), date: day(1), title: "Черновик эссе по английскому", done: false, createdAt: at() },
    ],
    focus: [
      { id: id("f"), date: day(-2), minutes: 50, label: "Матан", createdAt: at() },
      { id: id("f"), date: day(-1), minutes: 25, label: "Английский", createdAt: at() },
      { id: id("f"), date: day(0), minutes: 25, label: "Программирование", createdAt: at() },
    ],
  };
}
