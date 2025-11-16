import { Link, Routes, Route, NavLink } from "react-router-dom";
import Home from "./pages/Home";
import Favorites from "./pages/Favorites";

export default function App() {
  return (
    <div className="flex flex-col min-h-screen min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold">
            🌎  Travel Weather  ✈️
          </Link>

          <nav className="flex gap-4 text-sm">
            <NavLink to="/" className={({ isActive }) => `hover:text-emerald-400 ${isActive ? "text-emerald-400" : "text-slate-300"}`}>
              Dashboard
            </NavLink>
            <NavLink to="/favorites" className={({ isActive }) => `hover:text-emerald-400 ${isActive ? "text-emerald-400" : "text-slate-300"}`}>
              Favorites
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/favorites" element={<Favorites />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-800 bg-slate-900/70 text-center py-4 text-sm text-slate-400">
        © 2025 Jiun Sull
      </footer>
    </div>
  );
}
