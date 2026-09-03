import { validateConfig } from "./config.js";
import { createBot } from "./bot.js";
import { setupScheduler } from "./scheduler.js";
import { startApi } from "./server.js";

async function main() {
  validateConfig();

  // API para el front (CalendarView)
  startApi();

  const bot = createBot();
  setupScheduler(bot);

  console.log("[bot] iniciando...");

  // Long polling — ideal para desarrollo. Para producción podés usar webhooks.
  await bot.start({
    onStart: (info) => {
      console.log(`[bot] conectado como @${info.username} (id: ${info.id})`);
      console.log("[bot] escuchando mensajes. Probá /start en Telegram");
    },
  });
}

main().catch((err) => {
  console.error("[fatal]", err);
  process.exit(1);
});
