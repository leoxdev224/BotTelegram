export type DayContent = { caption: string; foto?: string; parseMode?: "Markdown" | "HTML" };
export type DayEntry = Record<string, DayContent>;
export type Calendar = Record<number, DayEntry>;

export const MESSAGE_IDS = [
  "bono_noche",
  "falta_30_noche",
  "estamos_activos_maniana",
  "bono_maniana",
  "fichas_extra",
  "estamos_activos_tarde",
  "bono_tarde",
  "falta_30_tarde",
] as const;

export const MESSAGE_LABELS: Record<string, string> = {
  bono_noche: "01:00 BONO NOCHE",
  falta_30_noche: "02:30 FALTAN 30 MIN",
  estamos_activos_maniana: "07:00 ESTAMOS ACTIVOS",
  bono_maniana: "12:00 BONO MAÑANA",
  fichas_extra: "15:00 FICHAS EXTRA",
  estamos_activos_tarde: "16:30 ACTIVOS TARDE",
  bono_tarde: "20:00 BONO TARDE",
  falta_30_tarde: "21:30 FALTA 30 TARDE",
};
