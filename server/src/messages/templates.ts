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

// Mensajes programados para la comunidad — 1 por horario de la tabla
// foto: puede ser URL https o path local ./assets/bono.jpg . Si la dejás vacía, manda solo texto.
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
    foto: "https://picsum.photos/id/237/800/600",
    parseMode: "Markdown",
  },
  {
    id: "falta_30_noche",
    cron: "30 2 * * *",
    caption: `⏰ *¡FALTAN 30 MIN PARA QUE ACABE EL BONO!* ⏰\nNo te quedes afuera.`,
    foto: "https://picsum.photos/id/238/800/600",
    parseMode: "Markdown",
  },
  {
    id: "historia_exito",
    cron: "0 3 * * *",
    caption: `🏆 *HISTORIA DE ÉXITO* 🏆\n¡Mirá este retiro! Vos podés ser el próximo.`,
    foto: "https://picsum.photos/id/239/800/600",
    parseMode: "Markdown",
  },
  {
    id: "estamos_activos_maniana",
    cron: "0 7 * * *",
    caption: `🟢 *¡ESTAMOS ACTIVOS!* 🟢\nYa estamos online para atenderte.`,
    foto: "https://picsum.photos/id/240/800/600",
    parseMode: "Markdown",
  },
  {
    id: "resenias_canal",
    cron: "30 8 * * *",
    caption: `⭐ *¡Subimos reseñas al canal!* ⭐\nMínimo 2 reseñas nuevas ya disponibles.`,
    foto: "https://picsum.photos/id/241/800/600",
    parseMode: "Markdown",
  },
  {
    id: "chequear_usuarios",
    cron: "30 9 * * *",
    caption: `👥 *Chequeo de usuarios nuevos* 👥\nRevisando altas — ¡bienvenidos a los nuevos!`,
    foto: "https://picsum.photos/id/242/800/600",
    parseMode: "Markdown",
  },
  {
    id: "chequear_usuarios",
    cron: "21 12 * * *",
    caption: `👥 *Chequeo de usuarios nuevos* 👥\nRevisando altas — ¡bienvenidos a los nuevos!`,
    foto: "https://picsum.photos/id/242/800/600",
    parseMode: "Markdown",
  },
  {
    id: "juegos_ganadores",
    cron: "30 10 * * *",
    caption: `🎰 *JUEGOS GANADORES DEL DÍA (ayer)* 🎰\n¡Estos fueron los que más pagaron!`,
    foto: "https://picsum.photos/id/243/800/600",
    parseMode: "Markdown",
  },
  {
    id: "bono_maniana",
    cron: "0 12 * * *",
    caption: `☀️ *BONO MAÑANA 100%* ☀️\n¡Bono disponible! Pedilo ahora.`,
    foto: "https://picsum.photos/id/244/800/600",
    parseMode: "Markdown",
  },
  {
    id: "colage_pagos",
    cron: "0 14 * * *",
    caption: `💸 *COLAGE DE PAGOS* 💸\nComprobantes reales de nuestros jugadores.`,
    foto: "https://picsum.photos/id/245/800/600",
    parseMode: "Markdown",
  },
  {
    id: "fichas_extra",
    cron: "0 15 * * *",
    caption: `🎁 *Beneficios fichas extra* 🎁\n¡Mirá este beneficio exclusivo!`,
    foto: "https://picsum.photos/id/246/800/600",
    parseMode: "Markdown",
  },
  {
    id: "estamos_activos_tarde",
    cron: "30 16 * * *",
    caption: `🟢 *¡SEGUIMOS ACTIVOS!* 🟢\nEstamos atendiendo con normalidad.`,
    foto: "https://picsum.photos/id/247/800/600",
    parseMode: "Markdown",
  },
  {
    id: "bono_tarde",
    cron: "0 20 * * *",
    caption: `🌇 *BONO TARDE 100%* 🌇\n¡Bono de la tarde disponible!`,
    foto: "https://picsum.photos/id/248/800/600",
    parseMode: "Markdown",
  },
  {
    id: "falta_30_tarde",
    cron: "30 21 * * *",
    caption: `⏰ *¡FALTAN 30 MIN PARA QUE ACABE EL BONO TARDE!* ⏰\nÚltima oportunidad.`,
    foto: "https://picsum.photos/id/249/800/600",
    parseMode: "Markdown",
  },
];
