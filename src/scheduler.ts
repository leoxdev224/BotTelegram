import cron from "node-cron";
import type { Bot } from "grammy";
import { config } from "./config.js";
import { messages } from "./messages/templates.js";

/**
 * Programa mensajes automáticos.
 * Si CHAT_ID está vacío, no se programan (solo comandos).
 * Ajustá los horarios en formato cron: https://crontab.guru/
 */
export function setupScheduler(bot: Bot): void {
  if (!config.chatId) {
    console.log("[scheduler] CHAT_ID vacío — mensajes automáticos desactivados (solo comandos)");
    return;
  }

  // Ejemplo 1: todos los días a las 09:00 (hora del servidor)
  cron.schedule("0 9 * * *", async () => {
    try {
      await bot.api.sendMessage(config.chatId, messages.recordatorioDiario);
      console.log("[scheduler] recordatorioDiario enviado");
    } catch (e) {
      console.error("[scheduler] error recordatorioDiario", e);
    }
  });

  // Ejemplo 2: todos los lunes a las 10:00
  cron.schedule("0 10 * * 1", async () => {
    try {
      await bot.api.sendMessage(config.chatId, messages.recordatorioSemanal, {
        parse_mode: "Markdown",
      });
      console.log("[scheduler] recordatorioSemanal enviado");
    } catch (e) {
      console.error("[scheduler] error recordatorioSemanal", e);
    }
  });

  // Ejemplo 3: cada minuto (solo para testear — comentado)
  // cron.schedule("* * * * *", async () => {
  //   await bot.api.sendMessage(config.chatId, "⏰ Test cada minuto");
  // });

  console.log("[scheduler] cron jobs registrados");
}
