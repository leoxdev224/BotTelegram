// Acá centralizás todos los mensajes automáticos
// Podés agregar los que quieras y programarlos con cron

export const messages = {
  bienvenida: (nombre: string) =>
    `¡Hola ${nombre}! 👋 Bienvenido/a a la comunidad.\n\nUsá /ayuda para ver qué puedo hacer.`,

  ayuda: `📋 *Comandos disponibles:*
/start - Inicia el bot
/ayuda - Muestra esta ayuda
/info - Info de la comunidad
/reglas - Reglas del grupo`,

  info: `ℹ️ *Sobre la comunidad:*\nSomos una comunidad de ... (editá este texto en src/messages/templates.ts)`,

  reglas: `📜 *Reglas:*\n1. Respeto ante todo\n2. No spam\n3. Consultas por el canal correspondiente`,

  // Mensajes automáticos programados
  recordatorioDiario: `☀️ ¡Buen día comunidad! No olviden revisar los anuncios de hoy.`,

  recordatorioSemanal: `📢 *Resumen semanal:* ¡Gracias por participar esta semana!`,
};
