# BotTelegram — Automatización de mensajes para comunidad

Bot de Telegram con Node + TypeScript que envía mensajes programados con foto + caption a una o varias comunidades, con calendario de 31 días editable desde un panel React.

## Stack

- **Server:** Node 26, TypeScript 7, grammY (Telegram), node-cron, Express, multer
- **Client:** React 19 + Vite + TypeScript, paleta Telegram (#0088cc)
- **Timezone:** `America/Argentina/Buenos_Aires`

## Estructura

```
BotTelegram/
  server/                 # bot + API
    src/
      index.ts            # inicia API + bot
      bot.ts              # comandos /start, /ayuda, /id, /test, /testall
      config.ts           # BOT_TOKEN, CHAT_IDS, TZ
      scheduler.ts        # cron 13 horarios, lee calendar por día del mes
      messages/
        templates.ts      # 13 horarios base (cron + caption + foto)
        calendar.ts       # 31 días x 13 mensajes (caption/foto por día)
      assets/days/01..31/ # fotos por día (opcional, fallback a base)
      routes/calendar.ts  # API REST
      server.ts           # Express
    data/calendar.json    # persistencia del front (generado al guardar)
    package.json
  client/                 # panel
    src/
      views/CalendarView.tsx   # grilla 31 días
      components/DayEditor.tsx # editor 13 mensajes del día
      types/calendar.ts
    vite.config.ts        # proxy /api -> localhost:3001
```

## Requisitos

- Node.js LTS (v22+)
- Cuenta de Telegram y bot creado en @BotFather

## Setup

1. **Clonar e instalar**
```powershell
git clone https://github.com/dalfon224-spec/BotTelegram.git
cd BotTelegram
npm install
cd server; npm install; cd ..
cd client; npm install; cd ..
```

2. **Env**
```powershell
Copy-Item server\.env.example server\.env
notepad server\.env
```
```env
BOT_TOKEN=123456:AAH...
CHAT_IDS=-5403016978,8893471167   # grupo (-540) o privado (889), separados por coma
TZ=America/Argentina/Buenos_Aires
```

3. **Crear bot y sacar CHAT_ID**
- @BotFather -> /newbot -> token
- Crear grupo, agregar a @city_win_bot como admin
- En el grupo mandar `/id` -> responde `chat id: -540...` (privado: `/id` en chat privado)
- Para múltiples, `CHAT_IDS=id1,id2`

## Uso

### Dev (bot + API + front)
```powershell
# terminal 1 — bot + API http://localhost:3001
cd server
npm run dev

# terminal 2 — front http://localhost:5173
cd client
npm run dev
```

### Build
```powershell
npm run build        # root: build server + client
# o separado
cd server; npm run build; npm start
cd client; npm run build
```

### Comandos del bot
- `/start`, `/ayuda`, `/info`, `/reglas` — usuario
- `/id`, `/chatid` — dentro del grupo devuelve su ID
- `/test` — envía el `bono_noche` del día de hoy a todos los CHAT_IDS
- `/testall` — envía los 13 base a todos los CHAT_IDS

## Calendario 31 días

- `server/src/messages/templates.ts` — 13 horarios fijos (`cron` + base)
- `server/src/messages/calendar.ts` — 31 entradas, cada día sobrescribe caption/foto
- `scheduler.ts` hace `new Date().getDate()` y manda `calendar[dia][id]` o fallback a base
- Fotos: URL `https://...` o path local `assets/days/03/bono_noche.jpg` (usa `InputFile` si existe, sino fallback)
- Panel `client/src/views/CalendarView.tsx` edita y guarda vía `PUT /api/calendar/:day` -> `server/data/calendar.json`

## Scheduler

`server/src/scheduler.ts` programa con `node-cron` y `timezone`:

| Cron | Mensaje |
|---|---|
| 0 1 * * * | BONO NOCHE |
| 30 2 * * * | FALTAN 30 MIN |
| 0 3 * * * | HISTORIA ÉXITO |
| ... | ... (13 total) |

Si `CHAT_IDS` vacío, solo comandos. Para test sin esperar, usar `/test`.

## API

- `GET /api/calendar` — todo
- `GET /api/calendar/:day` — día 1..31
- `PUT /api/calendar/:day` — guarda `{ bono_noche: { caption, foto } }`
- `POST /api/upload/:day` — `multipart foto`
- `GET /api/health`

## Deploy

Bot y API deben quedar 24/7 (VPS, Railway, Render). `server` corre bot polling + Express. No subir `server/.env`.

## Licencia

ISC
