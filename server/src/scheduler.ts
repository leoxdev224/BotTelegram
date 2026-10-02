import cron from "node-cron";
import fs from "node:fs";
import { Bot, InputFile } from "grammy";
import { config } from "./config.js";
import { scheduledMessages } from "./messages/templates.js";
import { calendar as staticCalendar } from "./messages/calendar.js";
import path from "node:path";

function getCalendar(): Record<number, Record<string, any>> {
  // Prioriza server/server/data (donde realmente escribe el panel cuando cwd=server) y luego server/data
  const candidates = [
    path.resolve(process.cwd(), "server/server/data/calendar.json"),
    path.resolve("server/server/data/calendar.json"),
    path.resolve("server/data/calendar.json"),
    path.resolve(process.cwd(), "server/data/calendar.json"),
    path.resolve("data/calendar.json"),
    path.resolve(process.cwd(), "data/calendar.json"),
    path.resolve(path.resolve("server/src/assets"), "../../data/calendar.json"),
  ];
  // Si hay dos JSON distintos, prefiere el más reciente
  let best: any = null;
  let bestMtime = 0;
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        const mtime = fs.statSync(p).mtimeMs;
        if (mtime > bestMtime) {
          bestMtime = mtime;
          best = JSON.parse(fs.readFileSync(p, "utf-8"));
        }
      } catch {
        return staticCalendar as any;
      }
    }
  }
  return best ?? (staticCalendar as any);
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
          if (!p || p.startsWith("http")) return p;
          const rel = p.replace(/^\//, "");
          const cands = [
            p,
            path.resolve(rel),
            path.resolve(process.cwd(), rel),
            path.resolve(process.cwd(), "server", rel),
            path.resolve(process.cwd(), "server/src", rel),
            path.resolve("server/src", rel),
            path.resolve("server", rel),
            path.resolve("src", rel),
            path.resolve("server/src/assets", rel.replace("assets/", "")),
            path.resolve(process.cwd(), "server/src/assets", rel.replace("assets/", "")),
            path.resolve(process.cwd(), "server/server/src/assets", rel.replace("assets/", "")),
            path.resolve(__dirname, "../assets", rel.replace("assets/", "")),
            path.resolve(__dirname, "../../src/assets", rel.replace("assets/", "")),
          ];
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
                  await bot.api.sendMessage(chatId, caption, { parse_mode: parseMode });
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
