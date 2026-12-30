import { useCallback, useEffect, useState } from "react";
import { api } from "./services/api";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import DashboardPage from "./pages/DashboardPage";
import LibrosPage from "./pages/LibrosPage";
import UsuariosPage from "./pages/UsuariosPage";
import PrestamosPage from "./pages/PrestamosPage";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [libros, setLibros] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [preselectedLibroId, setPreselectedLibroId] = useState(null);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [l, u, p] = await Promise.all([
        api.getLibros(),
        api.getUsuarios(),
        api.getPrestamos(),
      ]);
      setLibros(l);
      setUsuarios(u);
      setPrestamos(p);
    } catch (err) {
      notify("error", `No se pudo conectar con la API: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function handleQuickLoan(idLibro) {
    setPreselectedLibroId(idLibro);
    setPage("prestamos");
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar activePage={page} onNavigate={setPage} />

      <main className="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
        {loading ? (
          <p className="text-sm text-slate-500">Cargando datos...</p>
        ) : (
          <>
            {page === "dashboard" && (
              <DashboardPage
                libros={libros}
                usuarios={usuarios}
                prestamos={prestamos}
                onNavigate={setPage}
              />
            )}
            {page === "libros" && (
              <LibrosPage
                libros={libros}
                onRefresh={loadAll}
                onNotify={notify}
                onQuickLoan={handleQuickLoan}
              />
            )}
            {page === "usuarios" && (
              <UsuariosPage
                usuarios={usuarios}
                onRefresh={loadAll}
                onNotify={notify}
              />
            )}
            {page === "prestamos" && (
              <PrestamosPage
                libros={libros}
                usuarios={usuarios}
                prestamos={prestamos}
                preselectedLibroId={preselectedLibroId}
                onClearPreselected={() => setPreselectedLibroId(null)}
                onRefresh={loadAll}
                onNotify={notify}
              />
            )}
          </>
        )}
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
