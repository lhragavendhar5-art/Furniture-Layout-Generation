import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "../components/AppShell.jsx";
import { useWizard } from "../context/WizardContext.jsx";

export function RoomDetails() {
  const navigate = useNavigate();
  const { room, setRoom } = useWizard();
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    const L = Number(room.length);
    const W = Number(room.width);
    const H = Number(room.height);
    if (!Number.isFinite(L) || L <= 0) e.length = "Enter a positive number.";
    if (!Number.isFinite(W) || W <= 0) e.width = "Enter a positive number.";
    if (!Number.isFinite(H) || H <= 0) e.height = "Enter a positive number.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    navigate("/configure");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-lg">
        <h1 className="text-2xl font-bold text-blue-950">Layout History</h1>
        <p className="mt-1 text-sm text-slate-600">
          Room dimensions (feet). All values must be positive numbers.
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Room shape
            </label>
            <select
              value={room.shape}
              onChange={(ev) =>
                setRoom((r) => ({ ...r, shape: ev.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-900/15"
            >
              <option value="rectangle">Rectangle</option>
              <option value="square">Square</option>
              <option value="l-shape">L-shape</option>
            </select>
          </div>

          {["length", "width", "height"].map((key) => (
            <div key={key}>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 capitalize">
                {key} (ft)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={room[key]}
                onChange={(ev) =>
                  setRoom((r) => ({ ...r, [key]: ev.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-900/15"
              />
              {errors[key] ? (
                <p className="mt-1 text-xs text-red-600">{errors[key]}</p>
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-between gap-3">
          <Link
            to="/home"
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50"
          >
            Back
          </Link>
          <button
            type="button"
            onClick={next}
            className="rounded-xl bg-gradient-to-r from-blue-900 to-blue-800 px-6 py-2.5 text-sm font-semibold text-white shadow-md"
          >
            Next &gt;
          </button>
        </div>
      </div>
    </AppShell>
  );
}
