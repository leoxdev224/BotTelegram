export type DayContent = { caption: string; foto?: string; parseMode?: "Markdown" | "HTML" };
export type DayEntry = Record<string, DayContent>;
export type Calendar = Record<number, DayEntry>;

export const MESSAGE_IDS = [
  "bono_noche",
  "bono_maniana",
  "bono_tarde",
] as const;

export const MESSAGE_LABELS: Record<string, string> = {
  bono_noche: "01:00 BONO NOCHE",
  bono_maniana: "12:00 BONO MAÑANA",
  bono_tarde: "20:00 BONO TARDE",
};
