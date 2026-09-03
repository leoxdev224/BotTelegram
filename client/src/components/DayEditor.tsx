import { MESSAGE_IDS, MESSAGE_LABELS, type DayEntry } from "../types/calendar";

type Props = {
  day: number;
  data: DayEntry;
  onChange: (id: string, field: "caption" | "foto", value: string) => void;
  onClose: () => void;
  onSave: () => void;
};

export default function DayEditor({ day, data, onChange, onClose, onSave }: Props) {
  const dd = String(day).padStart(2, "0");
  return (
    <div style={overlay}>
      <div style={modal}>
        <div style={header}>
          <h2>Día {dd} — 11 mensajes</h2>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </div>
        <div style={grid}>
          {MESSAGE_IDS.map((id) => (
            <div key={id} style={card}>
              <strong>{MESSAGE_LABELS[id]}</strong>
              <label style={label}>Caption (Markdown)</label>
              <textarea
                rows={3}
                value={data[id]?.caption ?? ""}
                onChange={(e) => onChange(id, "caption", e.target.value)}
                style={textarea}
                placeholder={`Texto día ${dd}`}
              />
              <label style={label}>Foto (URL o assets/days/{dd}/{id}.jpg)</label>
              <input
                value={data[id]?.foto ?? ""}
                onChange={(e) => onChange(id, "foto", e.target.value)}
                style={input}
                placeholder={`assets/days/${dd}/${id}.jpg`}
              />
              {data[id]?.foto && (
                <img
                  src={data[id].foto.startsWith("assets/") ? "#" : data[id].foto}
                  alt={id}
                  style={preview}
                  onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                />
              )}
            </div>
          ))}
        </div>
        <div style={footer}>
          <button onClick={onClose} style={secondaryBtn}>Cancelar</button>
          <button onClick={onSave} style={primaryBtn}>Guardar día {dd}</button>
        </div>
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: "fixed", inset: 0, background: "rgba(13,22,33,0.6)", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: 24, overflow: "auto", zIndex: 1000, backdropFilter: "blur(6px)",
};
const modal: React.CSSProperties = {
  background: "#17212b", borderRadius: 16, width: "100%", maxWidth: 1100, padding: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.4)", border: "1px solid #2b5278",
};
const header: React.CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, color: "#ffffff" };
const closeBtn: React.CSSProperties = { border: "1px solid #2b5278", background: "#242f3d", borderRadius: 8, width: 36, height: 36, cursor: "pointer", fontSize: 18, color: "#aab8c2" };
const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16, maxHeight: "65vh", overflow: "auto", paddingRight: 8 };
const card: React.CSSProperties = { border: "1px solid #2b5278", borderRadius: 12, padding: 12, display: "flex", flexDirection: "column", gap: 6, background: "#242f3d" };
const label: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "#aab8c2", marginTop: 4 };
const textarea: React.CSSProperties = { width: "100%", borderRadius: 8, border: "1px solid #2b5278", padding: 8, fontSize: 13, resize: "vertical", background: "#0e1621", color: "#f5f8fa" };
const input: React.CSSProperties = { width: "100%", borderRadius: 8, border: "1px solid #2b5278", padding: 8, fontSize: 13, background: "#0e1621", color: "#f5f8fa" };
const preview: React.CSSProperties = { width: "100%", height: 120, objectFit: "cover", borderRadius: 8, marginTop: 6, background: "#0e1621", border: "1px solid #2b5278" };
const footer: React.CSSProperties = { display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 };
const primaryBtn: React.CSSProperties = { background: "#2b88d8", color: "#fff", border: "none", borderRadius: 8, padding: "10px 18px", cursor: "pointer", fontWeight: 600 };
const secondaryBtn: React.CSSProperties = { background: "#242f3d", border: "1px solid #2b5278", borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: "#aab8c2" };
