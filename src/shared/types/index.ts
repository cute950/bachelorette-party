export interface TextQuestion { type: 'text'; q: string; answers: string[]; hint?: string }
export interface ChoiceQuestion { type: 'choice'; q: string; options: string[]; correct: number; hint?: string }
export type Question = TextQuestion | ChoiceQuestion;

export interface Zone {
  id: string;
  emoji: string;
  title: string;
  friend: string;
  intro: string;
  videoUrl: string;      // '' — покажется заглушка
  questions: Question[];
}

export interface QuestConfig {
  bride: string;
  finalWord: string;     // длина = количеству зон, буква на зону по порядку
  finalText: string;
  hintAfter: number;     // неверных попыток до подсказки
  skipAfter: number;     // неверных попыток до «Пропустить»
}
