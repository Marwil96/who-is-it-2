export type ClueType = "nationality" | "era" | "profession" | "fact" | "trait";

export interface Clue {
  type: ClueType;
  text: string;
  icon: string;
}

export interface QuestionAnswer {
  question: string;
  answer: string;
  valid: boolean; // false for identity-revealing questions that don't count
  clue?: Clue; // New field for extracted clue
}

export interface GameState {
  date: string;
  questions: QuestionAnswer[];
  status: "playing" | "won" | "lost";
  guessedIn: number | null;
  personName: string | null;
  imageUrl: string | null;
  // Practice mode fields
  isPractice?: boolean;
  practiceId?: string | null;
  category?: string;
  categoryEmoji?: string;
}

export interface Stats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  distribution: number[]; // Index 0 = won in 1 question, etc.
}

export const INITIAL_STATS: Stats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};
