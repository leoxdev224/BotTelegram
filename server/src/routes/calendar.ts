import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import { calendar as staticCalendar } from "../messages/calendar.js";

const router = Router();

function getDataPath(): string {
  const candidates = [
    path.resolve("server/server/data/calendar.json"),
    path.resolve(process.cwd(), "server/server/data/calendar.json"),
    path.resolve("server/data/calendar.json"),
    path.resolve(process.cwd(), "server/data/calendar.json"),
    path.resolve("data/calendar.json"),
    path.resolve(process.cwd(), "data/calendar.json"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
    if (fs.existsSync(path.dirname(p))) return p;
  }
  return candidates[0];
}

function getAllDataPaths(): string[] {
  return [
    path.resolve("server/data/calendar.json"),
    path.resolve("server/server/data/calendar.json"),
    path.resolve(process.cwd(), "server/data/calendar.json"),
    path.resolve(process.cwd(), "server/server/data/calendar.json"),
  ];
}

// Carga inicial desde calendar.ts si no existe JSON - elige el más reciente si hay dos
function loadCalendar(): Record<string, any> {
  const paths = getAllDataPaths().filter((p) => fs.existsSync(p));
  let best: any = null;
  let bestMtime = 0;
  for (const p of paths) {
    try {
      const mtime = fs.statSync(p).mtimeMs;
      if (mtime > bestMtime) {
        bestMtime = mtime;
        best = JSON.parse(fs.readFileSync(p, "utf-8"));
      }
    } catch {}
  }
  if (best) return best;
  const p = getDataPath();
  if (fs.existsSync(p)) {
    try {
      return JSON.parse(fs.readFileSync(p, "utf-8"));
    } catch {
      return staticCalendar as any;
    }
  }
  return staticCalendar as any;
}

function saveCalendar(data: any) {
  const json = JSON.stringify(data, null, 2);
  for (const p of getAllDataPaths()) {
    try {
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, json);
    } catch {}
  }
}

// GET /api/calendar -> todo
router.get("/", (_req, res) => {
  const cal = loadCalendar();
  res.json(cal);
});

// GET /api/calendar/:day -> dia 1..31
router.get("/:day", (req, res) => {
  const day = Number(req.params.day);
  if (day < 1 || day > 31) return res.status(400).json({ error: "dia 1..31" });
  const cal = loadCalendar();
  res.json(cal[day] ?? {});
});

// PUT /api/calendar/:day -> guarda dia
router.put("/:day", (req, res) => {
  const day = Number(req.params.day);
  if (day < 1 || day > 31) return res.status(400).json({ error: "dia 1..31" });
  const cal = loadCalendar();
  cal[day] = req.body;
  saveCalendar(cal);
  res.json({ ok: true, day, data: cal[day] });
});

export default router;
