import "dotenv/config";

export const config = {
  botToken: process.env.BOT_TOKEN ?? "",
  chatId: process.env.CHAT_ID ?? "",
  timezone: process.env.TZ ?? "America/Argentina/Buenos_Aires",
};

export function validateConfig(): void {
  if (!config.botToken) {
    throw new Error(
      "Falta BOT_TOKEN en .env — crealo en @BotFather y pegalo en .env (ver .env.example)"
    );
  }
}
