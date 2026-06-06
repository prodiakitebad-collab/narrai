export interface Chapter {
  title: string;
  content: string;
  chapterNumber: number;
}

export interface StorySettings {
  title: string;
  description: string;
  genre: string;
  language: string;
  numChapters: number;
}

export type StoryLanguage = "FR" | "EN";

export interface GenreOption {
  value: string;
  label: {
    FR: string;
    EN: string;
  };
}

export const GENRE_OPTIONS: GenreOption[] = [
  { value: "Aventure", label: { FR: "Aventure", EN: "Adventure" } },
  { value: "Romance", label: { FR: "Romance", EN: "Romance" } },
  { value: "Horreur", label: { FR: "Horreur", EN: "Horror" } },
  { value: "Sci-Fi", label: { FR: "Sci-Fi", EN: "Sci-Fi" } },
  { value: "Fantaisie", label: { FR: "Fantaisie", EN: "Fantasy" } },
  { value: "Thriller", label: { FR: "Thriller", EN: "Thriller" } },
  { value: "Historique", label: { FR: "Historique", EN: "Historical" } },
  { value: "Comédie", label: { FR: "Comédie", EN: "Comedy" } },
  { value: "Drame", label: { FR: "Drame", EN: "Drama" } },
  { value: "Mystère", label: { FR: "Mystère", EN: "Mystery" } },
];
