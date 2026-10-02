import express from "express";
import cors from "cors";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import calendarRouter from "./routes/calendar.js";
import authRouter from "./routes/auth.js";
import { auth } from "./middleware/auth.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Auth (sin token)
app.use("/api/auth", authRouter);

// API calendario (protegida)
app.use("/api/calendar", auth, calendarRouter);

// Upload de fotos -> assets/days/DD/ (soporta cwd en root o en server/)
function resolveAssetDir(day: string): string {
  const dd = String(day).padStart(2, "0");
  const candidates = [
    path.resolve(`server/src/assets/days/${dd}`),
    path.resolve(`src/assets/days/${dd}`),
    path.resolve(process.cwd(), `src/assets/days/${dd}`),
    path.resolve(process.cwd(), `server/src/assets/days/${dd}`),
  ];
  for (const p of candidates) {
    if (fs.existsSync(path.dirname(p)) || p.includes("server/src/assets")) return p;
  }
  return candidates[0];
}

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const day = (req.params as any).day ?? req.body.day ?? "00";
    const dir = resolveAssetDir(day);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage });

app.post("/api/upload/:day", auth, upload.single("foto"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "no file" });
  const day = String(req.params.day).padStart(2, "0");
  const rel = `assets/days/${day}/${req.file.originalname}`;
  res.json({ ok: true, path: rel });
});

// Servir assets
const assetCandidates = [
  path.resolve("server/src/assets"),
  path.resolve("src/assets"),
  path.resolve(process.cwd(), "src/assets"),
  path.resolve(process.cwd(), "server/src/assets"),
];
for (const p of assetCandidates) {
  if (fs.existsSync(p)) {
    app.use("/assets", express.static(p));
    break;
  }
}

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// En producción, el mismo proceso sirve el panel compilado de React. Esto
// permite mantener bot, API y panel activos con una sola aplicación de PM2.
const clientCandidates = [
  path.resolve("client/dist"),
  path.resolve(process.cwd(), "client/dist"),
  path.resolve(__dirname, "../../client/dist"),
];
const clientDist = clientCandidates.find((candidate) =>
  fs.existsSync(path.join(candidate, "index.html"))
);

if (clientDist) {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (
      req.method !== "GET" ||
      req.path.startsWith("/api/") ||
      req.path.startsWith("/assets/")
    ) {
      return next();
    }
    return res.sendFile(path.join(clientDist, "index.html"));
  });
}

export function startApi(port = Number(process.env.PORT ?? 3001)) {
  app.listen(port, () => console.log(`[api] http://localhost:${port}`));
  return app;
}

export default app;
