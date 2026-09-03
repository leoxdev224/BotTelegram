import cron from "node-cron";
import type { Bot } from "grammy";
import { config } from "./config.js";
import { scheduledMessages } from "./messages/templates.js";

export function setupScheduler(bot: Bot): void {
  if (config.chatIds.length === 0) {
    console.log("[scheduler] CHAT_IDS vacío — mensajes automáticos desactivados (solo comandos)");
    return;
  }

  for (const msg of scheduledMessages) {
    cron.schedule(
      msg.cron,
      async () => {
        try {
          for (const chatId of config.chatIds) {
            try {
              if (msg.foto) {
                try {
                  await bot.api.sendPhoto(chatId, msg.foto, {
                    caption: msg.caption,
                    parse_mode: msg.parseMode,
                  });
                } catch (photoErr) {
                  console.warn(`[scheduler] sendPhoto falló ${msg.id} -> ${chatId}, fallback a texto`, photoErr);
                  await bot.api.sendMessage(chatId, `${msg.caption}\n${msg.foto}`, {
                    parse_mode: msg.parseMode,
                  });
                }
              } else {
                await bot.api.sendMessage(chatId, msg.caption, {
                  parse_mode: msg.parseMode,
                });
              }
              console.log(`[scheduler] ${msg.id} -> ${chatId} enviado (${msg.cron} ${config.timezone})`);
            } catch (inner) {
              console.error(`[scheduler] error ${msg.id} -> ${chatId}`, inner);
            }
          }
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
