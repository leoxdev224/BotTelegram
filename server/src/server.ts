import express from "express";
import cors from "cors";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import calendarRouter from "./routes/calendar.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// API calendario
app.use("/api/calendar", calendarRouter);

// Upload de fotos -> server/assets/days/DD/
const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const day = (req.params as any).day ?? req.body.day ?? "00";
    const dir = path.resolve(`server/src/assets/days/${String(day).padStart(2, "0")}`);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage });

app.post("/api/upload/:day", upload.single("foto"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "no file" });
  const day = String(req.params.day).padStart(2, "0");
  const rel = `assets/days/${day}/${req.file.originalname}`;
  res.json({ ok: true, path: rel });
});

// Servir assets
app.use("/assets", express.static(path.resolve("server/src/assets")));

// Health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

export function startApi(port = Number(process.env.PORT ?? 3001)) {
  app.listen(port, () => console.log(`[api] http://localhost:${port}`));
  return app;
}

export default app;
