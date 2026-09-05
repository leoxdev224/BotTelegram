import cron from "node-cron";
import fs from "node:fs";
import { Bot, InputFile } from "grammy";
import { config } from "./config.js";
import { scheduledMessages } from "./messages/templates.js";
import { calendar as staticCalendar } from "./messages/calendar.js";
import path from "node:path";

function getCalendar(): Record<number, Record<string, any>> {
  const candidates = [
    path.resolve("server/data/calendar.json"),
    path.resolve("data/calendar.json"),
    path.resolve(process.cwd(), "data/calendar.json"),
    path.resolve(process.cwd(), "server/data/calendar.json"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, "utf-8"));
      } catch {
        return staticCalendar as any;
      }
    }
  }
  return staticCalendar as any;
}

export function setupScheduler(bot: Bot): void {
  if (config.chatIds.length === 0) {
    console.log("[scheduler] CHAT_IDS vacío — mensajes automáticos desactivados (solo comandos)");
    return;
  }

  for (const msg of scheduledMessages) {
    cron.schedule(
      msg.cron,
      async () => {
        // Contenido del día del mes (1..31) — si no hay para hoy, usa el base
        const day = new Date().getDate();
        const calendar = getCalendar();
        const dayContent = calendar[day]?.[msg.id];
        const caption = dayContent?.caption ?? msg.caption;
        const fotoRaw = dayContent?.foto ?? msg.foto;
        const parseMode = dayContent?.parseMode ?? msg.parseMode;

        // Si la foto es un path local y no existe, fallback a la base
        function resolveFoto(p: string): string | undefined {
          const cands = [
            p,
            path.resolve(p),
            path.resolve("server", p),
            path.resolve("server/src", p.replace("assets/", "assets/")),
            path.resolve("src", p.replace("assets/", "assets/")),
            path.resolve(process.cwd(), p),
            path.resolve(process.cwd(), "server", p),
            path.resolve(process.cwd(), "server/src", p.replace("assets/", "assets/")),
          ];
          // además probar server/src/assets directamente
          const extra = path.resolve("server/src/assets", p.replace("assets/", ""));
          cands.push(extra);
          for (const c of cands) if (fs.existsSync(c)) return c;
          return undefined;
        }
        let foto: string | InputFile | undefined = fotoRaw;
        if (fotoRaw?.startsWith("assets/")) {
          const resolved = resolveFoto(fotoRaw);
          if (resolved) {
            foto = new InputFile(resolved);
          } else {
            foto = msg.foto;
            if (foto?.startsWith("assets/")) {
              const r2 = resolveFoto(foto);
              foto = r2 ? new InputFile(r2) : undefined;
            }
          }
        }

        try {
          for (const chatId of config.chatIds) {
            try {
              if (foto) {
                try {
                  await bot.api.sendPhoto(chatId, foto as string | InputFile, {
                    caption,
                    parse_mode: parseMode,
                  });
                } catch (photoErr) {
                  console.warn(`[scheduler] sendPhoto falló ${msg.id} dia ${day} -> ${chatId}, fallback a texto`, photoErr);
                  await bot.api.sendMessage(chatId, `${caption}\n${fotoRaw ?? ""}`);
                }
              } else {
                await bot.api.sendMessage(chatId, caption, {
                  parse_mode: parseMode,
                });
              }
              console.log(`[scheduler] ${msg.id} dia ${day} -> ${chatId} enviado (${msg.cron} ${config.timezone})`);
            } catch (inner) {
              console.error(`[scheduler] error ${msg.id} dia ${day} -> ${chatId}`, inner);
            }
          }
        } catch (e) {
          console.error(`[scheduler] error ${msg.id}`, e);
        }
      },
      { timezone: config.timezone }
    );
    console.log(`[scheduler] registrado ${msg.id} -> ${msg.cron} (${config.timezone}) [calendario 31 dias]`);
  }

  // Para testear sin esperar al horario: descomentá esto 30 seg y comentá de nuevo
  // cron.schedule("*/1 * * * *", async () => {
  //   await bot.api.sendPhoto(config.chatId, "https://picsum.photos/300/200", { caption: "Test foto+texto" });
  // }, { timezone: config.timezone });

  console.log(`[scheduler] ${scheduledMessages.length} jobs registrados`);
}
