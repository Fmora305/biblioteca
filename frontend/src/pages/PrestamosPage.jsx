import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "../services/api";
import ConfirmModal from "../components/ConfirmModal";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function PrestamosPage({
  libros,
  usuarios,
  prestamos,
  preselectedLibroId,
  onClearPreselected,
  onRefresh,
  onNotify,
}) {
  const [form, setForm] = useState({
    id_libro: preselectedLibroId ? String(preselectedLibroId) : "",
    id_usuario: "",
    fecha_prestamo: todayISO(),
    fecha_devolucion_prevista: addDaysISO(7),
  });
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    if (preselectedLibroId) {
      setForm((prev) => ({ ...prev, id_libro: String(preselectedLibroId) }));
      onClearPreselected();
    }
  }, [preselectedLibroId, onClearPreselected]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (
      !form.id_libro ||
      !form.id_usuario ||
      !form.fecha_prestamo ||
      !form.fecha_devolucion_prevista
    ) {
      return onNotify(
        "error",
        "Selecciona libro, usuario y fechas del préstamo."
      );
    }
    if (form.fecha_devolucion_prevista < form.fecha_prestamo) {
      return onNotify(
        "error",
        "La fecha prevista de devolución no puede ser anterior a la fecha del préstamo."
      );
    }

    try {
      await api.createPrestamo({
        id_libro: Number(form.id_libro),
        id_usuario: Number(form.id_usuario),
        fecha_prestamo: form.fecha_prestamo,
        fecha_devolucion_prevista: form.fecha_devolucion_prevista,
      });
      onNotify(
        "success",
        "Préstamo registrado correctamente. Se descontó 1 ejemplar del stock."
      );
      setForm((prev) => ({ ...prev, id_libro: "", id_usuario: "" }));
      await onRefresh();
    } catch (err) {
      onNotify("error", err.message);
    }
  }

  async function handleDevolver(prestamo) {
    try {
      await api.devolverPrestamo(prestamo.id_prestamo, todayISO());
      onNotify(
        "success",
        `Devolución registrada para "${prestamo.libro_titulo}". Stock repuesto.`
      );
      await onRefresh();
    } catch (err) {
      onNotify("error", err.message);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await api.deletePrestamo(toDelete.id_prestamo);
      const extra =
        toDelete.estado !== "devuelto" ? " Se repuso 1 ejemplar al stock." : "";
      onNotify("success", `Préstamo eliminado correctamente.${extra}`);
      await onRefresh();
    } catch (err) {
      onNotify("error", err.message);
    } finally {
      setToDelete(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Préstamos y Devoluciones
        </h1>
        <p className="text-sm text-slate-600">
          Registra nuevos préstamos y controla las devoluciones pendientes.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-indigo-50/90 border border-indigo-200 rounded-lg p-4 space-y-4 shadow-xs"
      >
        <h2 className="text-sm font-semibold text-indigo-950 border-b border-indigo-200 pb-2">
          Nuevo préstamo
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label
              htmlFor="prestamo-libro"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Libro
            </label>
            <select
              id="prestamo-libro"
              name="id_libro"
              value={form.id_libro}
              onChange={handleChange}
              className="w-full border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Selecciona un libro...</option>
              {libros.map((l) => (
                <option
                  key={l.id_libro}
                  value={l.id_libro}
                  disabled={Number(l.stock) <= 0}
                >
                  {l.titulo}{" "}
                  {Number(l.stock) <= 0 ? "(Sin stock)" : `(${l.stock} disp.)`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prestamo-usuario"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Usuario
            </label>
            <select
              id="prestamo-usuario"
              name="id_usuario"
              value={form.id_usuario}
              onChange={handleChange}
              className="w-full border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Selecciona un usuario...</option>
              {usuarios.map((u) => (
                <option key={u.id_usuario} value={u.id_usuario}>
                  {u.nombre} ({u.documento})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="prestamo-fecha"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Fecha de préstamo
            </label>
            <input
              id="prestamo-fecha"
              type="date"
              name="fecha_prestamo"
              value={form.fecha_prestamo}
              onChange={handleChange}
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="prestamo-limite"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Fecha límite de devolución
            </label>
            <input
              id="prestamo-limite"
              type="date"
              name="fecha_devolucion_prevista"
              value={form.fecha_devolucion_prevista}
              onChange={handleChange}
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-indigo-700 text-white text-sm font-medium rounded-md hover:bg-indigo-800 cursor-pointer"
        >
          Registrar préstamo
        </button>
      </form>

      <div className="bg-slate-50 border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-800 text-slate-100">
              <tr>
                <th className="px-4 py-2.5 font-medium">Libro</th>
                <th className="px-4 py-2.5 font-medium">Usuario</th>
                <th className="px-4 py-2.5 font-medium">Préstamo</th>
                <th className="px-4 py-2.5 font-medium">Límite</th>
                <th className="px-4 py-2.5 font-medium">Devolución</th>
                <th className="px-4 py-2.5 font-medium">Estado</th>
                <th className="px-4 py-2.5 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {prestamos.length === 0 ? (
                <tr className="bg-slate-50">
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    No hay préstamos registrados.
                  </td>
                </tr>
              ) : (
                prestamos.map((p, idx) => {
                  const devuelto = p.estado === "devuelto";
                  return (
                    <tr
                      key={p.id_prestamo}
                      className={
                        idx % 2 === 0
                          ? "bg-white text-slate-900"
                          : "bg-slate-100/90 text-slate-900"
                      }
                    >
                      <td className="px-4 py-2.5 font-semibold">
                        {p.libro_titulo}
                      </td>
                      <td className="px-4 py-2.5">{p.usuario_nombre}</td>
                      <td className="px-4 py-2.5 text-slate-700">
                        {p.fecha_prestamo}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">
                        {p.fecha_devolucion_prevista}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">
                        {p.fecha_devolucion_real || "—"}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                            devuelto
                              ? "bg-emerald-200 text-emerald-900"
                              : p.estado === "vencido"
                              ? "bg-rose-200 text-rose-900"
                              : "bg-sky-200 text-sky-900"
                          }`}
                        >
                          {p.estado}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            disabled={devuelto}
                            onClick={() => handleDevolver(p)}
                            className={`px-2.5 py-1 text-xs font-medium rounded border ${
                              devuelto
                                ? "border-slate-300 text-slate-400 bg-slate-200 cursor-not-allowed"
                                : "border-emerald-700 text-emerald-900 bg-emerald-100 hover:bg-emerald-200 cursor-pointer"
                            }`}
                          >
                            Devolver
                          </button>
                          <button
                            onClick={() => setToDelete(p)}
                            title="Eliminar"
                            className="p-1.5 rounded bg-rose-100 text-rose-900 hover:bg-rose-200 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Eliminar préstamo"
        message={
          toDelete
            ? `¿Seguro que deseas eliminar el préstamo de "${toDelete.libro_titulo}" a "${toDelete.usuario_nombre}"?`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
