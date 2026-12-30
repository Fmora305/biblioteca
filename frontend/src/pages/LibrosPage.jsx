import { useState } from "react";
import { Pencil, Trash2, Search } from "lucide-react";
import { api } from "../services/api";
import ConfirmModal from "../components/ConfirmModal";

const EMPTY_FORM = {
  isbn: "",
  titulo: "",
  autor: "",
  editorial: "",
  anio_publicacion: "",
  stock: "",
};

export default function LibrosPage({
  libros,
  onRefresh,
  onNotify,
  onQuickLoan,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [toDelete, setToDelete] = useState(null);

  const filtered = libros.filter((l) => {
    const q = search.toLowerCase();
    return (
      l.titulo.toLowerCase().includes(q) ||
      l.autor.toLowerCase().includes(q) ||
      l.isbn.toLowerCase().includes(q)
    );
  });

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function startEdit(libro) {
    setEditingId(libro.id_libro);
    setForm({
      isbn: libro.isbn,
      titulo: libro.titulo,
      autor: libro.autor,
      editorial: libro.editorial,
      anio_publicacion: String(libro.anio_publicacion),
      stock: String(libro.stock),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const anio = Number(form.anio_publicacion);
    const stock = Number(form.stock);

    if (
      !form.isbn.trim() ||
      !form.titulo.trim() ||
      !form.autor.trim() ||
      !form.editorial.trim()
    ) {
      return onNotify(
        "error",
        "Completa todos los campos obligatorios del libro."
      );
    }
    if (!Number.isInteger(anio) || anio < 1000 || anio > 2100) {
      return onNotify(
        "error",
        "El año de publicación debe estar entre 1000 y 2100."
      );
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return onNotify(
        "error",
        "El stock debe ser un número entero igual o mayor a 0."
      );
    }

    const payload = {
      isbn: form.isbn.trim(),
      titulo: form.titulo.trim(),
      autor: form.autor.trim(),
      editorial: form.editorial.trim(),
      anio_publicacion: anio,
      stock,
    };

    try {
      if (editingId) {
        await api.updateLibro(editingId, payload);
        onNotify(
          "success",
          `Libro "${payload.titulo}" actualizado correctamente.`
        );
      } else {
        await api.createLibro(payload);
        onNotify("success", `Libro "${payload.titulo}" creado correctamente.`);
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
      await api.deleteLibro(toDelete.id_libro);
      onNotify(
        "success",
        `Libro "${toDelete.titulo}" eliminado correctamente.`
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
        <h1 className="text-xl font-semibold text-slate-900">
          Catálogo de Libros
        </h1>
        <p className="text-sm text-slate-600">
          Gestiona los libros y controla los ejemplares disponibles para
          préstamo.
        </p>
      </div>

      {/* Formulario con color suave y etiquetas visibles */}
      <form
        onSubmit={handleSubmit}
        className="bg-sky-50/90 border border-sky-200 rounded-lg p-4 space-y-4 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-sky-200 pb-2">
          <h2 className="text-sm font-semibold text-sky-950">
            {editingId ? "Editar libro" : "Registrar nuevo libro"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="text-xs font-medium text-sky-800 underline cursor-pointer"
            >
              Cancelar edición
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label
              htmlFor="libro-isbn"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              ISBN
            </label>
            <input
              id="libro-isbn"
              name="isbn"
              value={form.isbn}
              onChange={handleChange}
              placeholder="Ej. 978-0132350884"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="libro-titulo"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Título
            </label>
            <input
              id="libro-titulo"
              name="titulo"
              value={form.titulo}
              onChange={handleChange}
              placeholder="Nombre del libro"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="libro-autor"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Autor
            </label>
            <input
              id="libro-autor"
              name="autor"
              value={form.autor}
              onChange={handleChange}
              placeholder="Autor principal"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="libro-editorial"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Editorial
            </label>
            <input
              id="libro-editorial"
              name="editorial"
              value={form.editorial}
              onChange={handleChange}
              placeholder="Casa editorial"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="libro-anio"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Año de publicación
            </label>
            <input
              id="libro-anio"
              name="anio_publicacion"
              type="number"
              value={form.anio_publicacion}
              onChange={handleChange}
              placeholder="Ej. 2019"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="libro-stock"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Stock disponible
            </label>
            <input
              id="libro-stock"
              name="stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={handleChange}
              placeholder="Ej. 3"
              className="w-full bg-white border border-slate-400 rounded-md px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-sky-700 text-white text-sm font-medium rounded-md hover:bg-sky-800 cursor-pointer"
        >
          {editingId ? "Guardar cambios" : "Agregar libro"}
        </button>
      </form>

      {/* Buscador y Tabla contrastada */}
      <div className="bg-slate-50 border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="p-3 bg-slate-200/80 border-b border-slate-300 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-600" />
          <label htmlFor="buscar-libro" className="sr-only">
            Buscar libro
          </label>
          <input
            id="buscar-libro"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, autor o ISBN..."
            className="w-full bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-800 text-slate-100">
              <tr>
                <th className="px-4 py-2.5 font-medium">ISBN</th>
                <th className="px-4 py-2.5 font-medium">Título</th>
                <th className="px-4 py-2.5 font-medium">Autor</th>
                <th className="px-4 py-2.5 font-medium">Editorial</th>
                <th className="px-4 py-2.5 font-medium">Año</th>
                <th className="px-4 py-2.5 font-medium">Stock</th>
                <th className="px-4 py-2.5 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.length === 0 ? (
                <tr className="bg-slate-50">
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    No se encontraron libros.
                  </td>
                </tr>
              ) : (
                filtered.map((libro, idx) => {
                  const sinStock = Number(libro.stock) <= 0;
                  const zebra = idx % 2 === 0 ? "bg-white" : "bg-slate-100/90";
                  return (
                    <tr
                      key={libro.id_libro}
                      className={
                        sinStock
                          ? "bg-slate-200/70 text-slate-400"
                          : `${zebra} text-slate-900`
                      }
                    >
                      <td className="px-4 py-2.5 font-mono text-xs">
                        {libro.isbn}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">
                        {libro.titulo}
                      </td>
                      <td className="px-4 py-2.5">{libro.autor}</td>
                      <td className="px-4 py-2.5">{libro.editorial}</td>
                      <td className="px-4 py-2.5">{libro.anio_publicacion}</td>
                      <td className="px-4 py-2.5">
                        {sinStock ? (
                          <span className="text-xs text-slate-500 bg-slate-300/70 px-2 py-0.5 rounded font-semibold">
                            Sin stock (0)
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-900 bg-emerald-200 px-2 py-0.5 rounded font-semibold">
                            {libro.stock} disp.
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            disabled={sinStock}
                            onClick={() => onQuickLoan(libro.id_libro)}
                            className={`px-2.5 py-1 text-xs font-medium rounded border ${
                              sinStock
                                ? "border-slate-300 text-slate-400 bg-slate-200 cursor-not-allowed"
                                : "border-sky-700 text-sky-900 bg-sky-100 hover:bg-sky-200 cursor-pointer"
                            }`}
                          >
                            Prestar
                          </button>
                          <button
                            onClick={() => startEdit(libro)}
                            title="Editar"
                            className="p-1.5 rounded bg-amber-100 text-amber-900 hover:bg-amber-200 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setToDelete(libro)}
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
        title="Eliminar libro"
        message={
          toDelete
            ? `¿Seguro que deseas eliminar "${toDelete.titulo}"? Esta acción no se puede deshacer.`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
