import { useEffect, useState } from "react";
import DayEditor from "../components/DayEditor";
import type { Calendar } from "../types/calendar";

export default function CalendarView() {
  const [calendar, setCalendar] = useState<Calendar>({});
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const today = new Date().getDate();

  // Carga del back
  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("/api/calendar", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (r.status === 401) throw new Error("no autorizado");
        return r.json();
      })
      .then((data) => {
        if (Object.keys(data).length === 0) {
          // fallback mock si el back aún no tiene datos
          const c: Calendar = {};
          for (let d = 1; d <= 31; d++) {
            c[d] = {};
            const ids = ["bono_noche","falta_30_noche","historia_exito","estamos_activos_maniana","juegos_ganadores","bono_maniana","colage_pagos","fichas_extra","estamos_activos_tarde","bono_tarde","falta_30_tarde"];
            for (const id of ids) {
              const dd = String(d).padStart(2,"0");
              c[d][id] = { caption: `Texto día ${dd} - ${id} (editar)`, foto: `assets/days/${dd}/${id}.jpg`, parseMode: "Markdown" };
            }
          }
          setCalendar(c);
        } else {
          setCalendar(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleChange = (id: string, field: "caption" | "foto", value: string) => {
    if (selected === null) return;
    setCalendar((prev) => ({
      ...prev,
      [selected]: { ...prev[selected], [id]: { ...prev[selected][id], [field]: value } },
    }));
  };

  const handleSave = async () => {
    if (selected === null) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/calendar/${selected}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(calendar[selected]),
      });
      if (!res.ok) throw new Error(await res.text());
      alert(`Día ${String(selected).padStart(2,"0")} guardado en el back`);
    } catch (e) {
      alert(`Error guardando: ${e}`);
      console.error(e);
    }
    setSelected(null);
  };

  if (loading) return <div style={{ padding: 40, textAlign: "center", color: "#70777b" }}>Cargando calendario...</div>;

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: "0 auto", background: "#e6ebee", minHeight: "100vh" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <img src="/paper-plane.svg" alt="Telegram" width={36} height={36} style={{ flexShrink: 0 }} />
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#0088cc", margin: 0 }}>Calendario 31 días — Bot Telegram</h1>
      </div>
      <p style={{ color: "#4a5760" }}>Hoy es día {String(today).padStart(2,"0")} — clic en un día para editar sus 11 mensajes. Se guarda en el back y el scheduler lo usa automáticamente.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12, marginTop: 20 }}>
        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
          const isToday = d === today;
          const dd = String(d).padStart(2,"0");
          const hasContent = Object.keys(calendar[d] ?? {}).length > 0;
          return (
            <button
              key={d}
              onClick={() => setSelected(d)}
              style={{
                border: isToday ? "2px solid #0088cc" : "1px solid #e1e8ed",
                background: isToday ? "#0088cc" : "#ffffff",
                color: isToday ? "#ffffff" : "#000000",
                borderRadius: 12,
                padding: 16,
                cursor: "pointer",
                textAlign: "left",
                boxShadow: isToday ? "0 4px 12px rgba(0,136,204,0.3)" : "0 1px 2px rgba(0,0,0,0.05)",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800 }}>{dd}</div>
              <div style={{ fontSize: 11, opacity: isToday ? 0.9 : 0.6 }}>{hasContent ? "11 mensajes" : "vacío"} {isToday ? "• HOY" : ""}</div>
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <DayEditor
          day={selected}
          data={calendar[selected]}
          onChange={handleChange}
          onClose={() => setSelected(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
