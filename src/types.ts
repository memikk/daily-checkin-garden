export type Mood = "very good" | "good" | "neutral" | "hard" | "very hard";

export interface Entry {
  date: string; // ISO Date string YYYY-MM-DD
  mood: Mood;
  note: string;
}
