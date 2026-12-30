export default function DashboardPage({
  libros,
  usuarios,
  prestamos,
  onNavigate,
}) {
  const totalEjemplares = libros.reduce(
    (acc, l) => acc + Number(l.stock || 0),
    0
  );
  const prestamosActivos = prestamos.filter(
    (p) => p.estado === "activo"
  ).length;
  const prestamosVencidos = prestamos.filter(
    (p) => p.estado === "vencido"
  ).length;
  const recientes = prestamos.slice(0, 5);

  const cards = [
    {
      label: "Títulos registrados",
      value: libros.length,
      action: () => onNavigate("libros"),
      style: "bg-sky-100 border-sky-300 text-sky-950 hover:bg-sky-200/70",
      labelColor: "text-sky-800",
    },
    {
      label: "Ejemplares disponibles",
      value: totalEjemplares,
      action: () => onNavigate("libros"),
      style:
        "bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200/70",
      labelColor: "text-emerald-800",
    },
    {
      label: "Usuarios registrados",
      value: usuarios.length,
      action: () => onNavigate("usuarios"),
      style:
        "bg-amber-100 border-amber-300 text-amber-950 hover:bg-amber-200/70",
      labelColor: "text-amber-800",
    },
    {
      label: "Préstamos activos",
      value: prestamosActivos,
      action: () => onNavigate("prestamos"),
      style:
        "bg-indigo-100 border-indigo-300 text-indigo-950 hover:bg-indigo-200/70",
      labelColor: "text-indigo-800",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Panel de control
        </h1>
        <p className="text-sm text-slate-600">
          Resumen general de inventario y préstamos de la biblioteca.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={c.action}
            className={`border rounded-lg p-4 text-left transition-colors cursor-pointer ${c.style}`}
          >
            <p
              className={`text-xs font-semibold uppercase tracking-wide ${c.labelColor}`}
            >
              {c.label}
            </p>
            <p className="text-3xl font-bold mt-1.5">{c.value}</p>
          </button>
        ))}
      </div>

      {prestamosVencidos > 0 && (
        <div className="bg-rose-100 border border-rose-300 text-rose-900 px-4 py-3 rounded-lg text-sm">
          Hay <strong>{prestamosVencidos}</strong> préstamo(s) en estado{" "}
          <strong>vencido</strong> pendiente(s) de devolución.
        </div>
      )}

      <div className="bg-slate-50 border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="px-4 py-3 bg-slate-200/80 border-b border-slate-300 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Últimos préstamos
          </h2>
          <button
            onClick={() => onNavigate("prestamos")}
            className="text-xs font-medium text-sky-800 hover:text-sky-950 underline cursor-pointer"
          >
            Ver todos
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-800 text-slate-100">
              <tr>
                <th className="px-4 py-2.5 font-medium">Libro</th>
                <th className="px-4 py-2.5 font-medium">Usuario</th>
                <th className="px-4 py-2.5 font-medium">Fecha límite</th>
                <th className="px-4 py-2.5 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {recientes.length === 0 ? (
                <tr className="bg-slate-50">
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    No hay préstamos registrados todavía.
                  </td>
                </tr>
              ) : (
                recientes.map((p, idx) => (
                  <tr
                    key={p.id_prestamo}
                    className={idx % 2 === 0 ? "bg-white" : "bg-slate-100/90"}
                  >
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {p.libro_titulo}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {p.usuario_nombre}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {p.fecha_devolucion_prevista}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                          p.estado === "devuelto"
                            ? "bg-emerald-200 text-emerald-900"
                            : p.estado === "vencido"
                            ? "bg-rose-200 text-rose-900"
                            : "bg-sky-200 text-sky-900"
                        }`}
                      >
                        {p.estado}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
