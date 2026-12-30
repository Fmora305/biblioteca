import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { api } from "../services/api";
import ConfirmModal from "../components/ConfirmModal";

const EMPTY_FORM = { nombre: "", documento: "", correo: "", telefono: "" };

export default function UsuariosPage({ usuarios, onRefresh, onNotify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function startEdit(u) {
    setEditingId(u.id_usuario);
    setForm({
      nombre: u.nombre,
      documento: u.documento,
      correo: u.correo,
      telefono: u.telefono,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (
      !form.nombre.trim() ||
      !form.documento.trim() ||
      !form.correo.trim() ||
      !form.telefono.trim()
    ) {
      return onNotify(
        "error",
        "Todos los campos del usuario son obligatorios."
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.correo.trim())) {
      return onNotify("error", "Ingresa un correo electrónico válido.");
    }

    const payload = {
      nombre: form.nombre.trim(),
      documento: form.documento.trim(),
      correo: form.correo.trim().toLowerCase(),
      telefono: form.telefono.trim(),
    };

    try {
      if (editingId) {
        await api.updateUsuario(editingId, payload);
        onNotify(
          "success",
          `Usuario "${payload.nombre}" actualizado correctamente.`
        );
      } else {
        await api.createUsuario(payload);
        onNotify(
          "success",
          `Usuario "${payload.nombre}" registrado correctamente.`
        );
      }
      cancelEdit();
      await onRefresh();
    } catch (err) {
      onNotify("error", err.message);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await api.deleteUsuario(toDelete.id_usuario);
      onNotify(
        "success",
        `Usuario "${toDelete.nombre}" eliminado correctamente.`
      );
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
        <h1 className="text-xl font-semibold text-slate-900">Usuarios</h1>
        <p className="text-sm text-slate-600">
          Administra las personas habilitadas para solicitar préstamos.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-amber-50/90 border border-amber-200 rounded-lg p-4 space-y-4 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-amber-200 pb-2">
          <h2 className="text-sm font-semibold text-amber-950">
            {editingId ? "Editar usuario" : "Registrar usuario"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="text-xs font-medium text-amber-900 underline cursor-pointer"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="usuario-nombre"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nombre completo
            </label>
            <input
              id="usuario-nombre"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              placeholder="Ej. Camila Rojas"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label
              htmlFor="usuario-documento"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Documento de identidad
            </label>
            <input
              id="usuario-documento"
              name="documento"
              value={form.documento}
              onChange={handleChange}
              placeholder="Ej. 1085234901"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label
              htmlFor="usuario-correo"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Correo electrónico
            </label>
            <input
              id="usuario-correo"
              name="correo"
              type="email"
              value={form.correo}
              onChange={handleChange}
              placeholder="Ej. camila@correo.com"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label
              htmlFor="usuario-telefono"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Teléfono
            </label>
            <input
              id="usuario-telefono"
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
              placeholder="Ej. 3004567890"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-amber-700 text-white text-sm font-medium rounded-md hover:bg-amber-800 cursor-pointer"
        >
          {editingId ? "Guardar cambios" : "Agregar usuario"}
        </button>
      </form>

      <div className="bg-slate-50 border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-800 text-slate-100">
              <tr>
                <th className="px-4 py-2.5 font-medium">Nombre</th>
                <th className="px-4 py-2.5 font-medium">Documento</th>
                <th className="px-4 py-2.5 font-medium">Correo</th>
                <th className="px-4 py-2.5 font-medium">Teléfono</th>
                <th className="px-4 py-2.5 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {usuarios.length === 0 ? (
                <tr className="bg-slate-50">
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    No hay usuarios registrados.
                  </td>
                </tr>
              ) : (
                usuarios.map((u, idx) => (
                  <tr
                    key={u.id_usuario}
                    className={
                      idx % 2 === 0
                        ? "bg-white text-slate-900"
                        : "bg-slate-100/90 text-slate-900"
                    }
                  >
                    <td className="px-4 py-2.5 font-semibold">{u.nombre}</td>
                    <td className="px-4 py-2.5">{u.documento}</td>
                    <td className="px-4 py-2.5 text-slate-700">{u.correo}</td>
                    <td className="px-4 py-2.5 text-slate-700">{u.telefono}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => startEdit(u)}
                          title="Editar"
                          className="p-1.5 rounded bg-amber-100 text-amber-900 hover:bg-amber-200 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setToDelete(u)}
                          title="Eliminar"
                          className="p-1.5 rounded bg-rose-100 text-rose-900 hover:bg-rose-200 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Eliminar usuario"
        message={
          toDelete
            ? `¿Seguro que deseas eliminar a "${toDelete.nombre}"? Si tiene préstamos registrados no podrá eliminarse.`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
