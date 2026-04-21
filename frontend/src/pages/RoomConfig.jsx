import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "../components/AppShell.jsx";
import { useWizard } from "../context/WizardContext.jsx";

export function RoomConfig() {
  const navigate = useNavigate();
  const { room, roomConfig, setRoomConfig } = useWizard();

  const L = Number(room.length) || 1;
  const W = Number(room.width) || 1;

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold text-blue-950">Room configuration</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your room and choose orientation for the layout engine.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-800">Entered room</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-700">
            <li>
              Shape: <strong>{room.shape}</strong>
            </li>
            <li>
              Size:{" "}
              <strong>
                {room.length} ft × {room.width} ft × {room.height} ft
              </strong>
            </li>
          </ul>
        </div>

        <div className="mt-10">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Orientation (layout preference)
          </label>
          <select
            value={roomConfig.orientation}
            onChange={(e) =>
              setRoomConfig({ orientation: e.target.value })
            }
            className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-900/15"
          >
            <option value="north">North</option>
            <option value="south">South</option>
            <option value="east">East</option>
            <option value="west">West</option>
          </select>
        </div>

        <div className="mt-10">
          <h2 className="text-sm font-semibold text-slate-800">Basic preview (top view)</h2>
          <p className="mt-1 text-xs text-slate-500">
            Grid cells are proportional to room length × width (not to scale with furniture).
          </p>
          <div className="mt-4 flex justify-center">
            <div
              className="relative rounded-xl border-2 border-blue-300 bg-blue-50/80 shadow-inner"
              style={{
                width: "min(100%, 320px)",
                aspectRatio: `${L} / ${W}`,
              }}
            >
              <div className="absolute inset-2 rounded-md border border-dashed border-blue-400/60" />
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-slate-600">
                {room.length} ft
              </span>
              <span
                className="absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 text-xs text-slate-600"
                style={{ left: "-2rem" }}
              >
                {room.width} ft
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-between gap-3">
          <Link
            to="/room"
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-800 shadow-sm"
          >
            Back
          </Link>
          <button
            type="button"
            onClick={() => navigate("/furniture")}
            className="rounded-xl bg-gradient-to-r from-blue-900 to-blue-800 px-6 py-2.5 text-sm font-semibold text-white shadow-md"
          >
            Confirm &gt;
          </button>
        </div>
      </div>
    </AppShell>
  );
}
