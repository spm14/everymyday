import {
  BookOpen,
  Clapperboard,
  Footprints,
  Gamepad2,
  Moon,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { REST_KIND_IDS, type RestKind } from "@/lib/journal/types";

export interface RestMeta {
  id: RestKind;
  label: string;
  hint: string;
  icon: LucideIcon;
  titleLabel: string;
  titlePlaceholder: string;
  titleRequired: boolean;
}

export const REST_META: Record<RestKind, RestMeta> = {
  sleep: {
    id: "sleep",
    label: "Сон",
    hint: "Сколько спали и как выспались",
    icon: Moon,
    titleLabel: "Коротко",
    titlePlaceholder: "Проснулся рано, спал беспокойно",
    titleRequired: false,
  },
  games: {
    id: "games",
    label: "Игры",
    hint: "Сессии и часы по каждой игре",
    icon: Gamepad2,
    titleLabel: "Игра",
    titlePlaceholder: "Например, Hades",
    titleRequired: true,
  },
  walks: {
    id: "walks",
    label: "Прогулки",
    hint: "Маршруты и время на воздухе",
    icon: Footprints,
    titleLabel: "Где",
    titlePlaceholder: "Парк, набережная, двор",
    titleRequired: false,
  },
  reading: {
    id: "reading",
    label: "Чтение",
    hint: "Книги, статьи, конспекты",
    icon: BookOpen,
    titleLabel: "Что читали",
    titlePlaceholder: "Название книги или текста",
    titleRequired: false,
  },
  cinema: {
    id: "cinema",
    label: "Кино",
    hint: "Фильмы и сериалы",
    icon: Clapperboard,
    titleLabel: "Фильм или сериал",
    titlePlaceholder: "Название",
    titleRequired: false,
  },
  hobby: {
    id: "hobby",
    label: "Хобби",
    hint: "Музыка, рисование и всё остальное",
    icon: Palette,
    titleLabel: "Чем занимались",
    titlePlaceholder: "Гитара, рисунок, вязание",
    titleRequired: false,
  },
};

export const REST_LIST = REST_KIND_IDS.map((id) => REST_META[id]);

export function isRestKind(value: string): value is RestKind {
  return (REST_KIND_IDS as readonly string[]).includes(value);
}

export const MOOD_LABELS = ["", "Тяжело", "Так себе", "Ровно", "Хорошо", "Отлично"] as const;
export const ENERGY_LABELS = ["", "Нет сил", "Мало", "Нормально", "Бодро", "На подъёме"] as const;

export const ACCENTS = [
  { id: "clay" as const, label: "Глина", swatch: "swatch-clay" },
  { id: "moss" as const, label: "Мох", swatch: "swatch-moss" },
  { id: "sea" as const, label: "Море", swatch: "swatch-sea" },
];
