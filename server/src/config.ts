import dotenv from "dotenv";
import path from "node:path";

// Carga siempre el .env de server/, independientemente del directorio desde
// donde PM2 inicie el proceso.
dotenv.config({ path: path.resolve(__dirname, "../.env") });

export const config = {
  botToken: process.env.BOT_TOKEN ?? "",
  chatId: process.env.CHAT_ID ?? "",
  timezone: process.env.TZ ?? "America/Argentina/Buenos_Aires",
  // Soporta CHAT_ID único o CHAT_IDS="id1,id2,id3" para múltiples destinos
  get chatIds(): string[] {
    const raw = process.env.CHAT_IDS ?? process.env.CHAT_ID ?? "";
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  },
};

export function validateConfig(): void {
  if (!config.botToken) {
    throw new Error(
      "Falta BOT_TOKEN en .env — crealo en @BotFather y pegalo en .env (ver .env.example)"
    );
  }
}
