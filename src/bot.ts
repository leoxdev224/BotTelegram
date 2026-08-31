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

  // /test -> envía un mensaje de prueba a la comunidad (solo vos)
  bot.command("test", async (ctx) => {
    if (!config.chatId) return ctx.reply("CHAT_ID vacío en .env");
    try {
      const { scheduledMessages } = await import("./messages/templates.js");
      const msg = scheduledMessages[0]; // bono_noche
      if (msg.foto) {
        try {
          await ctx.api.sendPhoto(config.chatId, msg.foto, {
            caption: msg.caption,
            parse_mode: msg.parseMode,
          });
        } catch {
          await ctx.api.sendMessage(config.chatId, `${msg.caption}\n${msg.foto}`, { parse_mode: msg.parseMode });
        }
      } else {
        await ctx.api.sendMessage(config.chatId, msg.caption, { parse_mode: msg.parseMode });
      }
      await ctx.reply(`✅ Enviado "${msg.id}" a ${config.chatId}`);
    } catch (e) {
      await ctx.reply(`❌ Error: ${e}`);
    }
  });

  // /testall -> envía los 13 mensajes con 2s de pausa (solo para verificar)
  bot.command("testall", async (ctx) => {
    if (!config.chatId) return ctx.reply("CHAT_ID vacío");
    const { scheduledMessages } = await import("./messages/templates.js");
    await ctx.reply(`Enviando ${scheduledMessages.length} mensajes a ${config.chatId}...`);
    for (const msg of scheduledMessages) {
      try {
        if (msg.foto) {
          try {
            await ctx.api.sendPhoto(config.chatId, msg.foto, { caption: msg.caption, parse_mode: msg.parseMode });
          } catch {
            await ctx.api.sendMessage(config.chatId, `${msg.caption}\n${msg.foto}`, { parse_mode: msg.parseMode });
          }
        } else {
          await ctx.api.sendMessage(config.chatId, msg.caption, { parse_mode: msg.parseMode });
        }
        await new Promise((r) => setTimeout(r, 2000));
      } catch (e) {
        console.error(`error testall ${msg.id}`, e);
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
