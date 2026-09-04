import { useState } from "react";

type Props = { onLogin: () => void };

export default function LoginView({ onLogin }: Props) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "error");
      localStorage.setItem("token", data.token);
      onLogin();
    } catch (err: any) {
      setError(err.message ?? "credenciales invalidas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#e6ebee", padding: 24 }}>
      <form onSubmit={handleSubmit} style={card}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <img src="/paper-plane.svg" width={32} height={32} alt="" />
          <h1 style={{ margin: 0, color: "#0088cc", fontSize: 22, fontWeight: 800 }}>Bot Telegram — Login</h1>
        </div>
        <p style={{ color: "#000000", fontSize: 20, marginTop: 0 }}>CityWin</p>

        <label style={label}>Usuario</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} style={input} placeholder="admin" />

        <label style={label}>Contraseña</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={input} placeholder="admin123" />

        {error && <div style={{ color: "#dc2626", fontSize: 13, marginTop: 8 }}>{error}</div>}

        <button type="submit" disabled={loading} style={btn}>
          {loading ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    </div>
  );
}

const card: React.CSSProperties = { background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 380, boxShadow: "0 10px 30px rgba(0,0,0,0.1)", border: "1px solid #e1e8ed" };
const label: React.CSSProperties = { fontSize: 11, fontWeight: 700, color: "#4a5760", marginTop: 12, display: "block" };
const input: React.CSSProperties = { width: "100%", borderRadius: 8, border: "1px solid #e1e8ed", padding: "10px 12px", marginTop: 4, fontSize: 14, boxSizing: "border-box" as any };
const btn: React.CSSProperties = { marginTop: 16, width: "100%", background: "#0088cc", color: "#fff", border: "none", borderRadius: 8, padding: "12px", fontWeight: 700, cursor: "pointer" };
