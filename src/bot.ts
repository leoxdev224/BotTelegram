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
