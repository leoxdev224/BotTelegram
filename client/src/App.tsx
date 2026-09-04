import { useEffect, useState } from 'react'
import CalendarView from './views/CalendarView'
import LoginView from './views/LoginView'

function App() {
  const [auth, setAuth] = useState<boolean>(() => !!localStorage.getItem("token"));

  useEffect(() => {
    // verifica token al cargar
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch("/api/calendar", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (r.status === 401) {
          localStorage.removeItem("token");
          setAuth(false);
        }
      })
      .catch(() => {});
  }, []);

  if (!auth) return <LoginView onLogin={() => setAuth(true)} />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "8px 24px", background: "#e6ebee" }}>
        <button
          onClick={() => { localStorage.removeItem("token"); setAuth(false); }}
          style={{ background: "#fff", border: "1px solid #e1e8ed", borderRadius: 8, padding: "6px 12px", cursor: "pointer", color: "#4a5760" }}
        >
          Cerrar sesión
        </button>
      </div>
      <CalendarView />
    </div>
  );
}

export default App
