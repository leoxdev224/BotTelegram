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
    id: "falta_30_noche",
    cron: "30 2 * * *",
    caption: `⏰ *¡FALTAN 30 MIN PARA QUE ACABA EL BONO!* ⏰\nNo te quedes afuera.`,
    foto: "assets/days/01/falta_30_noche.jpg",
    parseMode: "Markdown",
  },
  {
    id: "historia_exito",
    cron: "0 3 * * *",
    caption: `🏆 *HISTORIA DE ÉXITO* 🏆\n¡Mirá este retiro! Vos podés ser el próximo.`,
    foto: "assets/days/01/historia_exito.jpg",
    parseMode: "Markdown",
  },
  {
    id: "estamos_activos_maniana",
    cron: "0 7 * * *",
    caption: `🟢 *¡ESTAMOS ACTIVOS!* 🟢\nYa estamos online para atenderte.`,
    foto: "assets/days/01/estamos_activos_maniana.jpg",
    parseMode: "Markdown",
  },
  {
    id: "juegos_ganadores",
    cron: "30 10 * * *",
    caption: `🎰 *JUEGOS GANADORES DEL DÍA (ayer)* 🎰\n¡Estos fueron los que más pagaron!`,
    foto: "assets/days/01/juegos_ganadores.jpg",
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
    id: "colage_pagos",
    cron: "0 14 * * *",
    caption: `💸 *COLAGE DE PAGOS* 💸\nComprobantes reales de nuestros jugadores.`,
    foto: "assets/days/01/colage_pagos.jpg",
    parseMode: "Markdown",
  },
  {
    id: "fichas_extra",
    cron: "0 15 * * *",
    caption: `🎁 *Beneficios fichas extra* 🎁\n¡Mirá este beneficio exclusivo!`,
    foto: "assets/days/01/fichas_extra.jpg",
    parseMode: "Markdown",
  },
  {
    id: "estamos_activos_tarde",
    cron: "30 16 * * *",
    caption: `🟢 *¡SEGUIMOS ACTIVOS!* 🟢\nEstamos atendiendo con normalidad.`,
    foto: "assets/days/01/estamos_activos_tarde.jpg",
    parseMode: "Markdown",
  },
  {
    id: "bono_tarde",
    cron: "0 20 * * *",
    caption: `🌇 *BONO TARDE 100%* 🌇\n¡Bono de la tarde disponible!`,
    foto: "assets/days/01/bono_tarde.jpg",
    parseMode: "Markdown",
  },
  {
    id: "falta_30_tarde",
    cron: "30 21 * * *",
    caption: `⏰ *¡FALTAN 30 MIN PARA QUE ACABA EL BONO TARDE!* ⏰\nÚltima oportunidad.`,
    foto: "assets/days/01/falta_30_tarde.jpg",
    parseMode: "Markdown",
  },
];