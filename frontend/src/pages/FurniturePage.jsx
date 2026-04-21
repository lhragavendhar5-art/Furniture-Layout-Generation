import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bed, Plus, Sofa, Table2, Trash2 } from "lucide-react";
import { AppShell } from "../components/AppShell.jsx";
import { useWizard } from "../context/WizardContext.jsx";
import { FURNITURE_CATALOG, FURNITURE_MAP } from "../constants/furnitureCatalog.js";

const iconFor = (t) =>
  t === "bed" ? Bed : t === "sofa" ? Sofa : Table2;

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random()}`;

const emptyRow = () => ({
  id: uid(),
  type: "bed",
  length: "",
  width: "",
  depth: "1",
  quantity: 1,
  rotation: 0,
});

const applyDefaultsForType = (row, nextType) => {
  const d = FURNITURE_MAP[nextType] || FURNITURE_CATALOG[0];
  return {
    ...row,
    type: nextType,
    length: row.length || String(d.defaultLength),
    width: row.width || String(d.defaultWidth),
  };
};

export function FurniturePage() {
  const navigate = useNavigate();
  const { furniture, setFurniture } = useWizard();
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!furniture.length) {
      setFurniture([emptyRow()]);
    }
  }, [furniture.length, setFurniture]);

  const rows = furniture.length ? furniture : [emptyRow()];

  const updateRow = (id, patch) => {
    setFurniture(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const updateType = (id, nextType) => {
    setFurniture(rows.map((r) => (r.id === id ? applyDefaultsForType(r, nextType) : r)));
  };

  const removeRow = (id) => {
    const next = rows.filter((r) => r.id !== id);
    setFurniture(next.length ? next : [emptyRow()]);
  };

  const addRow = () => {
    setFurniture([...rows, emptyRow()]);
  };

  const validate = () => {
    const errs = {};
    rows.forEach((r) => {
      const L = Number(r.length);
      const W = Number(r.width);
      const D = Number(r.depth);
      const Q = Number(r.quantity);
      if (!Number.isFinite(L) || L <= 0) errs[`${r.id}-l`] = "Positive length required.";
      if (!Number.isFinite(W) || W <= 0) errs[`${r.id}-w`] = "Positive width required.";
      if (!Number.isFinite(D) || D <= 0) errs[`${r.id}-d`] = "Positive depth required.";
      if (!Number.isInteger(Q) || Q < 1) errs[`${r.id}-q`] = "Quantity = 1.";
    });
    return errs;
  };

  const next = () => {
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;
    navigate("/layout-preview");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl">
        <h1 className="text-2xl font-bold text-blue-950">Add Furniture Details</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add furniture items with dimensions and quantity. You can mix beds, sofas,
          tables, chairs, wardrobes, desks, TV units, and dining tables.
        </p>

        <div className="mt-8 space-y-6">
          {rows.map((r) => {
            const Icon = iconFor(r.type);
            return (
              <div
                key={r.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-3">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Furniture type
                    </label>
                    <div className="relative">
                      <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-800" />
                      <select
                        value={r.type}
                        onChange={(e) => updateType(r.id, e.target.value)}
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-900/15"
                      >
                        {FURNITURE_CATALOG.map((item) => (
                          <option key={item.type} value={item.type}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="lg:col-span-3">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Length (ft)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={r.length}
                      onChange={(e) => updateRow(r.id, { length: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                    {fieldErrors[`${r.id}-l`] ? (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors[`${r.id}-l`]}</p>
                    ) : null}
                  </div>
                  <div className="lg:col-span-3">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Width (ft)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={r.width}
                      onChange={(e) => updateRow(r.id, { width: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                    {fieldErrors[`${r.id}-w`] ? (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors[`${r.id}-w`]}</p>
                    ) : null}
                  </div>
                  <div className="lg:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Depth (ft)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={r.depth}
                      onChange={(e) => updateRow(r.id, { depth: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                    {fieldErrors[`${r.id}-d`] ? (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors[`${r.id}-d`]}</p>
                    ) : null}
                  </div>
                  <div className="lg:col-span-1">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Qty
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={r.quantity}
                      onChange={(ev) =>
                        updateRow(r.id, { quantity: parseInt(ev.target.value, 10) || 1 })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                    />
                    {fieldErrors[`${r.id}-q`] ? (
                      <p className="mt-1 text-xs text-red-600">{fieldErrors[`${r.id}-q`]}</p>
                    ) : null}
                  </div>
                  <div className="flex items-end justify-end lg:col-span-12">
                    <button
                      type="button"
                      onClick={() => removeRow(r.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      aria-label="Remove row"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={addRow}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/50 py-3 text-sm font-medium text-blue-900 hover:bg-blue-50"
        >
          <Plus className="h-4 w-4" />
          Add More Furniture
        </button>

        <div className="mt-10 flex flex-wrap justify-between gap-3">
          <Link
            to="/configure"
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-800 shadow-sm"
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
