import { Bot } from "grammy";
import { config } from "./config.js";
import { messages } from "./messages/templates.js";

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

  // /test -> envía el bono_noche del DIA DE HOY (según calendar.ts)
  bot.command("test", async (ctx) => {
    if (config.chatIds.length === 0) return ctx.reply("CHAT_IDS vacío en .env");
    try {
      const { scheduledMessages } = await import("./messages/templates.js");
      const { calendar } = await import("./messages/calendar.js");
      const day = new Date().getDate();
      const base = scheduledMessages[0]; // bono_noche
      const dayContent = calendar[day]?.[base.id];
      const caption = dayContent?.caption ?? base.caption;
      const foto = dayContent?.foto ?? base.foto;
      const parseMode = dayContent?.parseMode ?? base.parseMode;
      for (const chatId of config.chatIds) {
        if (foto) {
          try {
            await ctx.api.sendPhoto(chatId, foto, { caption, parse_mode: parseMode });
          } catch {
            // fallback sin Markdown para no romper con "_" del path
            await ctx.api.sendMessage(chatId, `${caption}\n${foto}`);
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

  // /testall -> envía los 13 mensajes con 2s de pausa a todos los chats
  bot.command("testall", async (ctx) => {
    if (config.chatIds.length === 0) return ctx.reply("CHAT_IDS vacío");
    const { scheduledMessages } = await import("./messages/templates.js");
    await ctx.reply(`Enviando ${scheduledMessages.length} mensajes a ${config.chatIds.join(", ")}...`);
    for (const msg of scheduledMessages) {
      for (const chatId of config.chatIds) {
        try {
          if (msg.foto) {
            try {
              await ctx.api.sendPhoto(chatId, msg.foto, { caption: msg.caption, parse_mode: msg.parseMode });
            } catch {
              await ctx.api.sendMessage(chatId, `${msg.caption}\n${msg.foto}`);
            }
          } else {
            await ctx.api.sendMessage(chatId, msg.caption, { parse_mode: msg.parseMode });
          }
          await new Promise((r) => setTimeout(r, 2000));
        } catch (e) {
          console.error(`error testall ${msg.id} -> ${chatId}`, e);
        }
      }
    }
    await ctx.reply("✅ testall terminado");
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
