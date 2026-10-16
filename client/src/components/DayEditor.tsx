import { useState } from "react";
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
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);

  async function uploadFile(id: string, file: File) {
    // Renombra a id + extensión original para que quede assets/days/DD/id.jpg
    const ext = file.name.includes(".") ? "." + file.name.split(".").pop() : ".jpg";
    const normalized = ext.toLowerCase();
    // asegurar .jpg/.png/.webp
    const finalName = `${id}${normalized}`;
    const renamed = new File([file], finalName, { type: file.type });
    const token = localStorage.getItem("token");
    const fd = new FormData();
    fd.append("foto", renamed);
    setUploading(id);
    try {
      const res = await fetch(`/api/upload/${dd}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      // json.path = assets/days/DD/id.jpg
      onChange(id, "foto", json.path);
    } catch (e) {
      alert(`Error subiendo foto: ${e}`);
    } finally {
      setUploading(null);
    }
  }

  function handleDrop(e: React.DragEvent, id: string) {
    e.preventDefault();
    setDragOver(null);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) uploadFile(id, file);
  }

  function handlePaste(e: React.ClipboardEvent, id: string) {
    const item = Array.from(e.clipboardData.items).find((i) => i.type.startsWith("image/"));
    if (item) {
      const file = item.getAsFile();
      if (file) {
        e.preventDefault();
        uploadFile(id, file);
      }
    }
  }

  // preview src: /assets/... via proxy, o URL externa
  function previewSrc(foto?: string) {
    if (!foto) return null;
    if (foto.startsWith("assets/")) return `/${foto}`;
    if (foto.startsWith("http")) return foto;
    return `/${foto}`;
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <div style={header}>
          <h2>Día {dd} — {MESSAGE_IDS.length} mensajes</h2>
          <button onClick={onClose} style={closeBtn}>✕</button>
        </div>
        <p style={{ color: "#aab8c2", fontSize: 12, margin: "0 0 12px 0" }}>Tip cajeros: arrastrá una imagen, pegá con Ctrl+V o hacé clic en “Subir” sobre la tarjeta. Se guardará como <code>assets/days/{dd}/ID.jpg</code> y luego pulsá “Guardar día”.</p>
        <div style={grid}>
          {MESSAGE_IDS.map((id) => {
            const foto = data[id]?.foto ?? "";
            const src = previewSrc(foto);
            return (
              <div
                key={id}
                style={{
                  ...card,
                  borderColor: dragOver === id ? "#2b88d8" : "#2b5278",
                  background: dragOver === id ? "#1a3a5a" : "#242f3d",
                }}
                onDragOver={(e) => { e.preventDefault(); setDragOver(id); }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => handleDrop(e, id)}
                onPaste={(e) => handlePaste(e, id)}
              >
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
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    value={foto}
                    onChange={(e) => onChange(id, "foto", e.target.value)}
                    style={{ ...input, flex: 1 }}
                    placeholder={`assets/days/${dd}/${id}.jpg`}
                  />
                  <label style={uploadBtn}>
                    {uploading === id ? "..." : "Subir"}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadFile(id, f);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>
                <div style={{ fontSize: 10, color: "#7a8a9a" }}>{dragOver === id ? "Soltá la imagen aquí" : "Arrastrá / pegá (Ctrl+V) una imagen aquí"}</div>
                {src && (
                  <img
                    src={src}
                    alt={id}
                    style={preview}
                    onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
                    onLoad={(e) => ((e.target as HTMLImageElement).style.display = "block")}
                  />
                )}
              </div>
            );
          })}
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
const preview: React.CSSProperties = { width: "100%", height: 140, objectFit: "cover", borderRadius: 8, marginTop: 6, background: "#0e1621", border: "1px solid #2b5278", display: "block" };
const uploadBtn: React.CSSProperties = { background: "#2b5278", color: "#fff", borderRadius: 8, padding: "8px 10px", cursor: "pointer", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", whiteSpace: "nowrap" };
const footer: React.CSSProperties = { display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 };
const primaryBtn: React.CSSProperties = { background: "#2b88d8", color: "#fff", border: "none", borderRadius: 8, padding: "10px 18px", cursor: "pointer", fontWeight: 600 };
const secondaryBtn: React.CSSProperties = { background: "#242f3d", border: "1px solid #2b5278", borderRadius: 8, padding: "10px 18px", cursor: "pointer", color: "#aab8c2" };
