import cron from "node-cron";
import type { Bot } from "grammy";
import { config } from "./config.js";
import { scheduledMessages } from "./messages/templates.js";

export function setupScheduler(bot: Bot): void {
  if (!config.chatId) {
    console.log("[scheduler] CHAT_ID vacío — mensajes automáticos desactivados (solo comandos)");
    return;
  }

  for (const msg of scheduledMessages) {
    cron.schedule(
      msg.cron,
      async () => {
        try {
          if (msg.foto) {
            try {
              await bot.api.sendPhoto(config.chatId, msg.foto, {
                caption: msg.caption,
                parse_mode: msg.parseMode,
              });
            } catch (photoErr) {
              console.warn(`[scheduler] sendPhoto falló ${msg.id}, fallback a texto`, photoErr);
              await bot.api.sendMessage(config.chatId, `${msg.caption}\n${msg.foto}`, {
                parse_mode: msg.parseMode,
              });
            }
          } else {
            await bot.api.sendMessage(config.chatId, msg.caption, {
              parse_mode: msg.parseMode,
            });
          }
          console.log(`[scheduler] ${msg.id} enviado (${msg.cron} ${config.timezone})`);
        } catch (e) {
          console.error(`[scheduler] error ${msg.id}`, e);
        }
      },
      { timezone: config.timezone }
    );
    console.log(`[scheduler] registrado ${msg.id} -> ${msg.cron} (${config.timezone})`);
  }

  // Para testear sin esperar al horario: descomentá esto 30 seg y comentá de nuevo
  // cron.schedule("*/1 * * * *", async () => {
  //   await bot.api.sendPhoto(config.chatId, "https://picsum.photos/300/200", { caption: "Test foto+texto" });
  // }, { timezone: config.timezone });

  console.log(`[scheduler] ${scheduledMessages.length} jobs registrados`);
}
