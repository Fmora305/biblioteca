import { BookOpen, LayoutDashboard, Users, Repeat } from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Inicio", icon: LayoutDashboard },
  { id: "libros", label: "Libros", icon: BookOpen },
  { id: "usuarios", label: "Usuarios", icon: Users },
  { id: "prestamos", label: "Préstamos", icon: Repeat },
];

export default function Navbar({ activePage, onNavigate }) {
  return (
    <header className="bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-sky-400" />
          <span className="font-semibold text-lg text-white tracking-tight">
            BiblioGest
          </span>
        </div>

        <nav className="flex flex-wrap gap-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-sky-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
