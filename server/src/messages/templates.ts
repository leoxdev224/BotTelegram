// Central de mensajes. Editá textos y fotos acá.
// Si foto es URL o path local, el scheduler usa sendPhoto. Si no hay foto, usa sendMessage.

export const messages = {
  bienvenida: (nombre: string) =>
    `¡Hola ${nombre}! 👋 Bienvenido/a a la comunidad.\n\nUsá /ayuda para ver qué puedo hacer.`,

  ayuda: `📋 *Comandos disponibles:*
/start - Inicia el bot
/ayuda - Muestra esta ayuda
/info - Info de la comunidad
/reglas - Reglas del grupo`,

  info: `ℹ️ *Sobre la comunidad:*\nSomos una comunidad de ... (editá este texto)`,

  reglas: `📜 *Reglas:*\n1. Respeto ante todo\n2. No spam\n3. Consultas por el canal correspondiente`,
};

export type ScheduledMessage = {
  id: string;
  cron: string; // https://crontab.guru/
  caption: string;
  foto?: string;
  parseMode?: "Markdown" | "HTML";
};

export const scheduledMessages: ScheduledMessage[] = [
  {
    id: "bono_noche",
    cron: "0 1 * * *",
    caption: `🌙 *BONO NOCHE 100%* 🌙\n¡Aprovechá el bono de la noche! Consultá por privado.`,
    foto: "assets/days/01/bono_noche.jpg",
    parseMode: "Markdown",
  },
  {
    id: "bono_maniana",
    cron: "0 12 * * *",
    caption: `☀️ *BONO MAÑANA 100%* ☀️\n¡Bono disponible! Pedilo ahora.`,
    foto: "assets/days/01/bono_maniana.jpg",
    parseMode: "Markdown",
  },
  {
    id: "bono_tarde",
    cron: "0 20 * * *",
    caption: `🌇 *BONO TARDE 100%* 🌇\n¡Bono de la tarde disponible!`,
    foto: "assets/days/01/bono_tarde.jpg",
    parseMode: "Markdown",
  },
];
