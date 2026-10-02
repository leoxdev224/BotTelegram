import { Bot, InputFile } from "grammy";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { messages } from "./messages/templates.js";

function resolveFotoLocal(p: string | undefined): string | undefined {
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
    path.resolve(__dirname, "../assets", rel.replace("assets/", "")),
    path.resolve(__dirname, "../../src/assets", rel.replace("assets/", "")),
  ];
  for (const c of cands) if (fs.existsSync(c)) return c;
  return undefined;
}

function getCalendarForBot(): Record<number, Record<string, any>> {
  const candidates = [
    path.resolve(process.cwd(), "server/server/data/calendar.json"),
    path.resolve("server/server/data/calendar.json"),
    path.resolve("server/data/calendar.json"),
    path.resolve(process.cwd(), "server/data/calendar.json"),
    path.resolve("data/calendar.json"),
    path.resolve(process.cwd(), "data/calendar.json"),
  ];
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
      } catch {}
    }
  }
  return best;
}

export function createBot(): Bot {
  const bot = new Bot(config.botToken);

  // /start
  bot.command("start", async (ctx) => {
    const nombre = ctx.from?.first_name ?? "amigo";
    await ctx.reply(messages.bienvenida(nombre));
  });

  // /ayuda
  bot.command("ayuda", async (ctx) => {
    await ctx.reply(messages.ayuda, { parse_mode: "Markdown" });
  });
  bot.command("help", async (ctx) => {
    await ctx.reply(messages.ayuda, { parse_mode: "Markdown" });
  });

  // /info
  bot.command("info", async (ctx) => {
    await ctx.reply(messages.info, { parse_mode: "Markdown" });
  });

  // /reglas
  bot.command("reglas", async (ctx) => {
    await ctx.reply(messages.reglas, { parse_mode: "Markdown" });
  });

  // /id -> dice el ID del chat donde se ejecuta (usalo DENTRO del grupo)
  bot.command("id", async (ctx) => {
    await ctx.reply(`chat id: ${ctx.chat?.id}\ntype: ${ctx.chat?.type}`);
  });
  bot.command("chatid", async (ctx) => {
    await ctx.reply(`chat id: ${ctx.chat?.id}\ntype: ${ctx.chat?.type}`);
  });

  // /test -> envía el bono_noche del DIA DE HOY (según calendar.json si existe, fallback a calendar.ts)
  bot.command("test", async (ctx) => {
    if (config.chatIds.length === 0) return ctx.reply("CHAT_IDS vacío en .env");
    try {
      const { scheduledMessages } = await import("./messages/templates.js");
      const { calendar: staticCal } = await import("./messages/calendar.js");
      const persisted = getCalendarForBot();
      const calendar = persisted ?? staticCal;
      const day = new Date().getDate();
      const base = scheduledMessages[0]; // bono_noche
      const dayContent = (calendar as any)[day]?.[base.id];
      const caption = dayContent?.caption ?? base.caption;
      const fotoRaw = dayContent?.foto ?? base.foto;
      const parseMode = dayContent?.parseMode ?? base.parseMode;
      const resolved = resolveFotoLocal(fotoRaw);
      const foto = resolved ? new InputFile(resolved) : fotoRaw?.startsWith("http") ? fotoRaw : undefined;
      for (const chatId of config.chatIds) {
        if (foto) {
          try {
            await ctx.api.sendPhoto(chatId, foto as string | InputFile, { caption, parse_mode: parseMode });
          } catch (e) {
            console.warn(`[test] sendPhoto falló, fallback a texto`, e);
            await ctx.api.sendMessage(chatId, caption, { parse_mode: parseMode });
          }
        } else {
          await ctx.api.sendMessage(chatId, caption, { parse_mode: parseMode });
        }
      }
      await ctx.reply(`✅ Enviado "${base.id}" dia ${day} a ${config.chatIds.join(", ")}`);
    } catch (e) {
      await ctx.reply(`❌ Error: ${e}`);
    }
  });

  // /testall -> envía los 11 mensajes del DÍA DE HOY (calendar[day] fallback a templates)
  bot.command("testall", async (ctx) => {
    if (config.chatIds.length === 0) return ctx.reply("CHAT_IDS vacío");
    const { scheduledMessages } = await import("./messages/templates.js");
    const { calendar: staticCal } = await import("./messages/calendar.js");
    const persisted = getCalendarForBot();
    const calendar = persisted ?? staticCal;
    const day = new Date().getDate();
    await ctx.reply(`Enviando ${scheduledMessages.length} mensajes del día ${String(day).padStart(2,"0")} a ${config.chatIds.join(", ")}...`);
    for (const msg of scheduledMessages) {
      const dayContent = (calendar as any)[day]?.[msg.id];
      const caption = dayContent?.caption ?? msg.caption;
      const fotoRaw = dayContent?.foto ?? msg.foto;
      const parseMode = dayContent?.parseMode ?? msg.parseMode;
      for (const chatId of config.chatIds) {
        try {
          const resolved = resolveFotoLocal(fotoRaw);
          const foto = resolved ? new InputFile(resolved) : fotoRaw?.startsWith("http") ? fotoRaw : undefined;
          if (foto) {
            try {
              await ctx.api.sendPhoto(chatId, foto as string | InputFile, { caption, parse_mode: parseMode });
            } catch (e) {
              console.warn(`[testall] sendPhoto falló ${msg.id} día ${day}`, e);
              await ctx.api.sendMessage(chatId, caption, { parse_mode: parseMode });
            }
          } else {
            await ctx.api.sendMessage(chatId, caption, { parse_mode: parseMode });
          }
          await new Promise((r) => setTimeout(r, 2000));
        } catch (e) {
          console.error(`error testall ${msg.id} -> ${chatId}`, e);
        }
      }
    }
    await ctx.reply(`✅ testall día ${String(day).padStart(2,"0")} terminado`);
  });

  // Mensaje de bienvenida a nuevos miembros (cuando agregan gente al grupo)
  bot.on("message:new_chat_members", async (ctx) => {
    for (const member of ctx.message.new_chat_members ?? []) {
      const nombre = member.first_name ?? "nuevo miembro";
      await ctx.reply(messages.bienvenida(nombre));
    }
  });

  // Log de errores
  bot.catch((err) => {
    console.error("[bot error]", err);
  });

  return bot;
}
