import { useEffect, useState } from "react";
import axios from "axios";

type Favorite = {
  _id: string;
  city: string;
};

const API_BASE = "http://localhost:4000";

export default function Favorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // get favorites 
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get<Favorite[]>(`${API_BASE}/api/favorites`);
        setFavorites(res.data);
      } catch (err) {
        console.error("Error fetching favorites:", err);
        setError("Could not load favorites.");
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, []);

  //delete favorite
  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`${API_BASE}/api/favorites/${id}`);
      setFavorites((prev) => prev.filter((fav) => fav._id !== id));
    } catch (err) {
      console.error("Error deleting favorite:", err);
      setError("Could not delete that favorite.");
    }
  };
  
  //ui
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">
        Favorite Cities
      </h1>

      {loading && <p className="text-sm text-slate-400">Loading favorites…</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}

      {favorites.length === 0 && !loading && !error && (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-sm text-slate-400">
          No favorites yet. Add a city from the dashboard.
        </div>
      )}

      <ul className="space-y-2">
        {favorites.map((fav) => (
          <li
            key={fav._id}
            className="flex items-center justify-between rounded-xl bg-slate-900/80 px-4 py-3 text-sm shadow-md shadow-slate-900/40"
          >
            <span className="font-medium text-slate-100">{fav.city}</span>
            <button
              onClick={() => handleDelete(fav._id)}
              className="rounded-lg border border-red-500/60 px-3 py-1 text-xs font-medium text-red-300 hover:bg-red-500/10"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
