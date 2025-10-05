import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const BACKEND_URL = "http://127.0.0.1:8000/predict";

export default function CarPricePredictorFigmaUI() {
  const [form, setForm] = useState({
    make: "",
    model: "",
    year: new Date().getFullYear(),
    mileage: 50000,
    fuel: "Petrol",
    transmission: "Automatic",
    owners: 1,
  });

  const [loading, setLoading] = useState(false);
  const [predictedPrice, setPredictedPrice] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((s) => ({
      ...s,
      [name]:
        name === "mileage" || name === "year" || name === "owners"
          ? Number(value)
          : value,
    }));
  }

  async function handlePredict(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setPredictedPrice(null);

    try {
      const payload = {
        year: form.year,
        mileage: form.mileage,
        engine_size: 2.0,
      };

      const res = await fetch(BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("API returned " + res.status);
      const data = await res.json();
      const price = data.predicted_price ?? null;
      setPredictedPrice(price);
      setHistory((h) => [
        { timestamp: new Date().toLocaleTimeString(), price },
        ...h,
      ].slice(0, 8));
    } catch (err) {
      setError("Unable to get prediction — check backend and CORS.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const sampleData = history
    .map((h) => ({ name: h.timestamp, price: h.price }))
    .reverse();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="max-w-6xl w-full bg-white shadow-xl rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-3"
      >
        {/* Main Panel */}
        <div className="lg:col-span-2 p-8 lg:p-10">
          <h1 className="text-2xl font-bold text-slate-800">Car Price Predictor</h1>

          <form
            onSubmit={handlePredict}
            className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <label className="block">
              <div className="text-xs text-slate-600">Make</div>
              <input
                name="make"
                value={form.make}
                onChange={handleChange}
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="Toyota"
              />
            </label>

            <label className="block">
              <div className="text-xs text-slate-600">Model</div>
              <input
                name="model"
                value={form.model}
                onChange={handleChange}
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
                placeholder="Corolla"
              />
            </label>

            <label className="block">
              <div className="text-xs text-slate-600">Year</div>
              <input
                name="year"
                type="number"
                value={form.year}
                onChange={handleChange}
                min="1990"
                max={new Date().getFullYear()}
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <div className="text-xs text-slate-600">Mileage (km)</div>
              <input
                name="mileage"
                type="number"
                value={form.mileage}
                onChange={handleChange}
                min="0"
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <div className="text-xs text-slate-600">Fuel</div>
              <select
                name="fuel"
                value={form.fuel}
                onChange={handleChange}
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option>Petrol</option>
                <option>Diesel</option>
                <option>Hybrid</option>
                <option>Electric</option>
              </select>
            </label>

            <label className="block">
              <div className="text-xs text-slate-600">Transmission</div>
              <select
                name="transmission"
                value={form.transmission}
                onChange={handleChange}
                className="mt-1 w-full border rounded-lg px-3 py-2 text-sm"
              >
                <option>Automatic</option>
                <option>Manual</option>
              </select>
            </label>

            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg px-4 py-2 font-medium"
              >
                {loading ? "Predicting..." : "Get Estimate"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm({
                    make: "",
                    model: "",
                    year: new Date().getFullYear(),
                    mileage: 50000,
                    fuel: "Petrol",
                    transmission: "Automatic",
                    owners: 1,
                  });
                  setPredictedPrice(null);
                  setHistory([]);
                }}
                className="bg-white border rounded-lg px-4 py-2 text-sm"
              >
                Reset
              </button>
            </div>
          </form>

          {error && <div className="text-red-500 mt-2">{error}</div>}
          {predictedPrice && (
            <div className="mt-4 text-xl font-bold">
              Estimated Price: ₹ {predictedPrice.toLocaleString()}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="p-6 bg-slate-50 border-l">
          <h3 className="text-sm font-medium text-slate-700">Recent Estimates</h3>

          <div className="mt-4 space-y-3">
            {history.length === 0 && (
              <div className="text-sm text-slate-400">
                No recent estimates yet. Make a prediction to see history.
              </div>
            )}

            {history.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-white border rounded-lg p-2 text-sm">
                <div>
                  <div className="text-slate-700 font-medium">
                    ₹ {item.price.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400">{item.timestamp}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-xs text-slate-500">
            <div>Trend</div>
            <div className="mt-2 h-36">
              {sampleData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-xs text-slate-400">
                  No data
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sampleData}>
                    <XAxis dataKey="name" hide />
                    <YAxis
                      domain={[
                        (dataMin) => Math.floor(dataMin * 0.9),
                        (dataMax) => Math.ceil(dataMax * 1.05),
                      ]}
                      hide
                    />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="price"
                      strokeWidth={2}
                      stroke="#4f46e5"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </aside>
      </motion.div>
    </div>
  );
}
