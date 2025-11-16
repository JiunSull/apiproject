import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import axios from "axios";

type WeatherData = {
  temp: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  description: string;
};

type DailyForecast = {
  date: string;
  day: string;
  tempHigh: number;
  tempLow: number;
  description: string;
};

const API_BASE = "http://localhost:4000";

export default function Home() {
  const [cityInput, setCityInput] = useState(""); //user input
  const [selectedCity, setSelectedCity] = useState("San Francisco"); //city when first loaded

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<DailyForecast[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [savingFavorite, setSavingFavorite] = useState(false);
  const [favoriteMessage, setFavoriteMessage] = useState<string | null>(null);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!cityInput.trim()) return;
    setSelectedCity(cityInput.trim());
  };

  useEffect(() => { // when city changes
    if (!selectedCity) return;

    const fetchWeather = async () => {
      const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

      try {
        setLoading(true);
        setError(null);

        // get current weather from api
        const current = await axios.get(
          "https://api.openweathermap.org/data/2.5/weather",
          {
            params: {
              q: selectedCity,
              appid: apiKey,
              units: "imperial",
            },
          }
        );

        const data = current.data; // get data

        setWeather({
          temp: data.main.temp,
          feelsLike: data.main.feels_like,
          humidity: data.main.humidity,
          wind: data.wind.speed,
          description: data.weather?.[0]?.description ?? "Unknown",
        });

        // get 5 day weather data
        const forecastRes = await axios.get(
          "https://api.openweathermap.org/data/2.5/forecast",
          {
            params: {
              q: selectedCity,
              appid: apiKey,
              units: "imperial",
            },
          }
        );

        const list = forecastRes.data.list;

        // group weather data by date
        const days: Record<string, { min: number; max: number; desc: string } > = {};

        //get low high temps for each day
        list.forEach((entry: any) => {
          const date = entry.dt_txt.split(" ")[0];
          const temp = entry.main.temp;

          if (!days[date]) {
            days[date] = {
              min: temp,
              max: temp,
              desc: entry.weather[0].description,
            };
          } else {
            days[date].min = Math.min(days[date].min, temp);
            days[date].max = Math.max(days[date].max, temp);
          }
        });

        // convert into array and take next 5 days
        const daily = Object.entries(days)
          .slice(0, 5)
          .map(([date, info]) => {
            const day = new Date(date).toLocaleDateString("en-US", {
              weekday: "short",
            });

            return {
              date,
              day,
              tempHigh: Math.round(info.max),
              tempLow: Math.round(info.min),
              description: info.desc,
            };
          });

        setForecast(daily);
      } catch (err) {
        console.error(err);
        setError("Could not load weather for that city.");
        setWeather(null);
        setForecast([]);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [selectedCity]);

  const handleSaveFavorite = async () => {
    if (!selectedCity.trim()) return;

    try {
      setSavingFavorite(true);
      setFavoriteMessage(null);

      await axios.post(`${API_BASE}/api/favorites`, {
        city: selectedCity.trim(),
      });

      setFavoriteMessage(`Saved ${selectedCity} to favorites.`);
    } catch (err: any) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setFavoriteMessage(err.response.data.error);
      } else {
        setFavoriteMessage("Could not save favorite.");
      }
    } finally {
      setSavingFavorite(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Travel Weather Dashboard
        </h1>
        <p className="text-sm text-slate-400">
          Enter a city to preview the weather before you travel.
        </p>
      </section>

      <section>
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 rounded-2xl bg-slate-900/70 p-4 shadow-lg shadow-slate-900/40 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            placeholder="Search a city"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          />
          <button
            type="submit"
            className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950"
          >
            Search
          </button>
        </form>

        <div className="mt-3 flex items-center gap-3">
          <button
            onClick={handleSaveFavorite}
            disabled={savingFavorite}
            className="rounded-xl border border-emerald-500/60 px-4 py-2 text-xs font-medium text-emerald-300"
          >
            {savingFavorite ? "Saving..." : "Save current city as favorite"}
          </button>

          {favoriteMessage && (
            <p className="text-xs text-slate-400">{favoriteMessage}</p>
          )}
        </div>
      </section>

      <section className="rounded-2xl bg-gradient-to-br from-sky-500/20 via-slate-900 to-slate-900 p-5 shadow-lg shadow-sky-700/30">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Current weather
            </p>
            <h2 className="mt-1 text-2xl font-semibold">{selectedCity}</h2>
          </div>

          <div className="rounded-full bg-sky-500/20 px-3 py-1 text-xs text-sky-300">
            Today
          </div>
        </div>

        {loading && <p className="mt-6 text-slate-300">Loading…</p>}
        {error && <p className="mt-6 text-red-400">{error}</p>}

        {weather && !loading && !error && (
          <div className="mt-6 flex items-end justify-between">
            <div className="space-y-2">
              <p className="flex items-baseline gap-2">
                <span className="text-5xl font-semibold">
                  {weather.temp}°F
                </span>
                <span className="text-sm text-slate-300">
                  {weather.description}
                </span>
              </p>
              <p className="text-xs text-slate-400">
                Feels like {weather.feelsLike}°F · Humidity{" "}
                {weather.humidity}% · Wind {weather.wind} mph
              </p>
            </div>

            <div className="text-right text-6xl">⛅</div>
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-slate-200">
          5-day forecast
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-5">
          {forecast.map((day) => (
            <div
              key={day.date}
              className="rounded-2xl bg-slate-900/80 p-3 text-sm shadow-md shadow-slate-900/40"
            >
              <p className="text-xs text-slate-400">{day.day}</p>
              <p className="mt-2 text-base font-semibold">
                {day.tempHigh}° /{" "}
                <span className="text-slate-400">{day.tempLow}°</span>
              </p>
              <p className="mt-1 text-xs text-slate-300">{day.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
