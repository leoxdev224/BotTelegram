import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = Router();
const SECRET = process.env.JWT_SECRET ?? "change-me-in-prod";

function getUserPath(): string {
  const candidates = [
    path.resolve("server/data/user.json"), // desde raíz
    path.resolve("data/user.json"), // desde server/
    path.resolve(process.cwd(), "data/user.json"),
    path.resolve(process.cwd(), "server/data/user.json"),
  ];
  for (const p of candidates) if (fs.existsSync(p)) return p;
  return candidates[0];
}
const USER_PATH = getUserPath();

router.post("/login", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) return res.status(400).json({ error: "falta username/password" });

  const userPath = getUserPath();
  if (!fs.existsSync(userPath)) return res.status(500).json({ error: "user.json no existe en " + userPath });
  const user = JSON.parse(fs.readFileSync(userPath, "utf-8"));

  if (username !== user.username) return res.status(401).json({ error: "credenciales invalidas" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "credenciales invalidas" });

  const token = jwt.sign({ username }, SECRET, { expiresIn: "8h" });
  res.json({ token, username });
});

export default router;
