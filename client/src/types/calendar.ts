export type DayContent = { caption: string; foto?: string; parseMode?: "Markdown" | "HTML" };
export type DayEntry = Record<string, DayContent>;
export type Calendar = Record<number, DayEntry>;

export const MESSAGE_IDS = [
  "bono_noche",
  "falta_30_noche",
  "historia_exito",
  "estamos_activos_maniana",
  "resenias_canal",
  "chequear_usuarios",
  "juegos_ganadores",
  "bono_maniana",
  "colage_pagos",
  "fichas_extra",
  "estamos_activos_tarde",
  "bono_tarde",
  "falta_30_tarde",
] as const;

export const MESSAGE_LABELS: Record<string, string> = {
  bono_noche: "01:00 BONO NOCHE",
  falta_30_noche: "02:30 FALTAN 30 MIN",
  historia_exito: "03:00 HISTORIA ÉXITO",
  estamos_activos_maniana: "07:00 ESTAMOS ACTIVOS",
  resenias_canal: "08:30 RESEÑAS",
  chequear_usuarios: "09:30 CHEQUEAR USUARIOS",
  juegos_ganadores: "10:30 GANADORES",
  bono_maniana: "12:00 BONO MAÑANA",
  colage_pagos: "14:00 COLAGE PAGOS",
  fichas_extra: "15:00 FICHAS EXTRA",
  estamos_activos_tarde: "16:30 ACTIVOS TARDE",
  bono_tarde: "20:00 BONO TARDE",
  falta_30_tarde: "21:30 FALTA 30 TARDE",
};
