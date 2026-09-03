import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import { calendar as staticCalendar } from "../messages/calendar.js";

const router = Router();
const DATA_PATH = path.resolve("server/data/calendar.json");

// Carga inicial desde calendar.ts si no existe JSON
function loadCalendar(): Record<string, any> {
  if (fs.existsSync(DATA_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
    } catch {
      return staticCalendar as any;
    }
  }
  return staticCalendar as any;
}

function saveCalendar(data: any) {
  fs.mkdirSync(path.dirname(DATA_PATH), { recursive: true });
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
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
