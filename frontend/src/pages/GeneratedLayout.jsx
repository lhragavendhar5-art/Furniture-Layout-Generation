import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "../components/AppShell.jsx";
import { useWizard } from "../context/WizardContext.jsx";
import { FURNITURE_MAP } from "../constants/furnitureCatalog.js";
import * as api from "../services/api.js";

const MIN_GAP_FT = 3.28084;

const formatApiError = (err) => {
  const detail = err?.response?.data?.detail;
  if (!detail) return "Could not generate layout.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => {
        if (typeof d === "string") return d;
        const path = Array.isArray(d?.loc) ? d.loc.join(".") : "request";
        return `${path}: ${d?.msg || "Invalid input"}`;
      })
      .join(" | ");
  }
  return "Could not generate layout.";
};

const toUiLayout = (layout) =>
  (layout || []).map((item, i) => ({
    ...item,
    _id: `${item.type}-${i}-${item.x}-${item.y}`,
  }));

const toApiLayout = (layout) =>
  (layout || []).map(({ _id, ...item }) => item);

const overlapsWithGap = (a, b, gap) => {
  return !(
    a.x + a.length + gap <= b.x ||
    b.x + b.length + gap <= a.x ||
    a.y + a.width + gap <= b.y ||
    b.y + b.width + gap <= a.y
  );
};

const validateManualLayout = (layout, roomL, roomW) => {
  const issues = [];
  let valid = true;
  for (let i = 0; i < layout.length; i += 1) {
    const it = layout[i];
    if (it.x < 0 || it.y < 0 || it.x + it.length > roomL || it.y + it.width > roomW) {
      valid = false;
      issues.push(`${it.type} is out of room bounds.`);
    }
    for (let j = i + 1; j < layout.length; j += 1) {
      if (overlapsWithGap(it, layout[j], MIN_GAP_FT)) {
        valid = false;
        issues.push(`${it.type} and ${layout[j].type} overlap / violate spacing.`);
      }
    }
  }
  const used = layout.reduce((acc, item) => acc + item.length * item.width, 0);
  const freeSpace = Math.max(0, Number((roomL * roomW - used).toFixed(2)));
  return { valid, issues, freeSpace };
};

export function GeneratedLayout() {
  const navigate = useNavigate();
  const {
    room,
    roomConfig,
    furniture,
    generatedOptions,
    setGeneratedOptions,
    setSelectedOptionIndex,
    setFreeSpace,
    selectedOptionIndex,
  } = useWizard();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [manualLayout, setManualLayout] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [layoutSeed, setLayoutSeed] = useState(0);
  const [drag, setDrag] = useState(null);

  const roomRef = useRef(null);

  const requestKey = useMemo(() => {
    const items = (furniture || []).map((r) => ({
      t: r.type,
      l: r.length,
      w: r.width,
      d: r.depth,
      q: r.quantity,
      rot: r.rotation,
    }));
    return JSON.stringify({
      L: room.length,
      W: room.width,
      H: room.height,
      shape: room.shape,
      o: roomConfig.orientation,
      items,
    });
  }, [room, roomConfig.orientation, furniture]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      setMessages([]);
      try {
        const items = (furniture || []).map((r) => ({
          type: r.type,
          length: Number(r.length),
          width: Number(r.width),
          depth: Number(r.depth) || 1,
          quantity: Number(r.quantity) || 1,
          rotation: Number(r.rotation) || 0,
        }));
        if (items.length === 0) {
          setMessages(["Add at least one furniture item."]);
          setLoading(false);
          return;
        }
        const body = {
          room: {
            length: Number(room.length),
            width: Number(room.width),
            height: Number(room.height),
            shape: room.shape,
          },
          furniture: items,
          room_config: { orientation: roomConfig.orientation },
        };
        const data = await api.generateLayout(body);
        if (cancelled) return;
        setGeneratedOptions(data.options || []);
        setSelectedOptionIndex(0);
        setFreeSpace(data.best?.free_space ?? 0);
        setLayoutSeed((x) => x + 1);
        const notes = [];
        (data.options || []).forEach((opt, i) => {
          if (!opt.valid) {
            notes.push(`Option ${i + 1}: not all pieces fit with 1m spacing.`);
          }
        });
        setMessages(notes);
      } catch (e) {
        if (!cancelled) {
          setError(formatApiError(e));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    requestKey,
    room,
    roomConfig.orientation,
    furniture,
    setGeneratedOptions,
    setSelectedOptionIndex,
    setFreeSpace,
  ]);

  const L = Number(room.length) || 1;
  const Wd = Number(room.width) || 1;
  const opts = generatedOptions.length ? generatedOptions : [];
  const active = opts[selectedOptionIndex] || opts[0];

  useEffect(() => {
    const next = toUiLayout(active?.layout || []);
    setManualLayout(next);
    setSelectedItemId(next[0]?._id || null);
  }, [selectedOptionIndex, layoutSeed]);

  const manualStats = useMemo(
    () => validateManualLayout(manualLayout, L, Wd),
    [manualLayout, L, Wd]
  );

  useEffect(() => {
    if (!manualLayout.length || !opts.length) return;
    const nextLayout = toApiLayout(manualLayout);
    setGeneratedOptions((prev) =>
      prev.map((opt, i) =>
        i === selectedOptionIndex
          ? {
              ...opt,
              layout: nextLayout,
              free_space: manualStats.freeSpace,
              valid: manualStats.valid,
            }
          : opt
      )
    );
    setFreeSpace(manualStats.freeSpace);
  }, [manualLayout, manualStats.freeSpace, manualStats.valid, selectedOptionIndex, setGeneratedOptions, setFreeSpace, opts.length]);

  useEffect(() => {
    if (!drag) return undefined;
    const onMove = (e) => {
      if (!roomRef.current) return;
      const rect = roomRef.current.getBoundingClientRect();
      const dxPx = e.clientX - drag.startX;
      const dyPx = e.clientY - drag.startY;
      const dxFt = (dxPx / rect.width) * L;
      const dyFt = (dyPx / rect.height) * Wd;
      setManualLayout((prev) =>
        prev.map((item) => {
          if (item._id !== drag.id) return item;
          const nx = Math.max(0, Math.min(L - item.length, Number((drag.origX + dxFt).toFixed(2))));
          const ny = Math.max(0, Math.min(Wd - item.width, Number((drag.origY + dyFt).toFixed(2))));
          return { ...item, x: nx, y: ny };
        })
      );
    };
    const onUp = () => setDrag(null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [drag, L, Wd]);

  const selectedItem = manualLayout.find((item) => item._id === selectedItemId) || null;

  const updateItem = (id, patch) => {
    setManualLayout((prev) =>
      prev.map((item) => (item._id === id ? { ...item, ...patch } : item))
    );
  };

  const rotateItem = () => {
    if (!selectedItem) return;
    const newLength = selectedItem.width;
    const newWidth = selectedItem.length;
    const x = Math.min(selectedItem.x, L - newLength);
    const y = Math.min(selectedItem.y, Wd - newWidth);
    updateItem(selectedItem._id, {
      length: Number(newLength.toFixed(2)),
      width: Number(newWidth.toFixed(2)),
      x: Number(Math.max(0, x).toFixed(2)),
      y: Number(Math.max(0, y).toFixed(2)),
      rotation: ((selectedItem.rotation || 0) + 90) % 180,
    });
  };

  const removeSelected = () => {
    if (!selectedItem) return;
    const next = manualLayout.filter((item) => item._id !== selectedItem._id);
    setManualLayout(next);
    setSelectedItemId(next[0]?._id || null);
  };

  const next = () => {
    navigate("/summary");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold text-blue-950">Generated Layout</h1>
        <p className="mt-1 text-sm text-slate-600">
          Drag furniture images to customize the layout. Use controls to edit X/Y or rotate.
        </p>

        {loading ? <p className="mt-8 text-slate-600">Computing layouts...</p> : null}
        {error ? (
          <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        {messages.map((m) => (
          <p
            key={m}
            className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
          >
            {m}
          </p>
        ))}

        {!loading && opts.length > 0 ? (
          <>
            <div className="mt-6 flex flex-wrap gap-2">
              {opts.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedOptionIndex(i)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium ${
                    i === selectedOptionIndex
                      ? "bg-blue-900 text-white"
                      : "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  Option {i + 1}
                  <span className="ml-2 opacity-80">(score {(opt.score * 100).toFixed(1)}%)</span>
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-sky-50 p-4 shadow-inner lg:col-span-2">
                <div
                  ref={roomRef}
                  className="relative mx-auto overflow-hidden rounded-xl border-2 border-blue-400 bg-white shadow-sm"
                  style={{
                    width: "100%",
                    maxWidth: "620px",
                    aspectRatio: `${L} / ${Wd}`,
                  }}
                >
                  {manualLayout.map((item) => {
                    const left = (item.x / L) * 100;
                    const top = (item.y / Wd) * 100;
                    const wPct = (item.length / L) * 100;
                    const hPct = (item.width / Wd) * 100;
                    const catalog = FURNITURE_MAP[item.type];
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onMouseDown={(e) => {
                          setSelectedItemId(item._id);
                          setDrag({
                            id: item._id,
                            startX: e.clientX,
                            startY: e.clientY,
                            origX: item.x,
                            origY: item.y,
                          });
                        }}
                        className={`absolute overflow-hidden rounded-md border-2 bg-white shadow transition ${
                          selectedItemId === item._id ? "border-blue-700" : "border-white/80"
                        }`}
                        style={{
                          left: `${left}%`,
                          top: `${top}%`,
                          width: `${wPct}%`,
                          height: `${hPct}%`,
                          transform: `rotate(${item.rotation || 0}deg)`,
                        }}
                      >
                        <img
                          src={catalog?.image}
                          alt={catalog?.label || item.type}
                          className="h-full w-full object-cover"
                          draggable={false}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 flex justify-between text-xs text-slate-600">
                  <span>{L} ft</span>
                  <span>{Wd} ft</span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="text-sm font-semibold text-slate-900">Manual Edit</h2>
                {selectedItem ? (
                  <div className="mt-3 space-y-3 text-sm">
                    <p className="capitalize text-slate-700">
                      Selected: <strong>{FURNITURE_MAP[selectedItem.type]?.label || selectedItem.type}</strong>
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-xs text-slate-600">
                        X (ft)
                        <input
                          type="number"
                          min="0"
                          max={Math.max(0, L - selectedItem.length)}
                          step="0.1"
                          value={selectedItem.x}
                          onChange={(e) =>
                            updateItem(selectedItem._id, {
                              x: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5"
                        />
                      </label>
                      <label className="text-xs text-slate-600">
                        Y (ft)
                        <input
                          type="number"
                          min="0"
                          max={Math.max(0, Wd - selectedItem.width)}
                          step="0.1"
                          value={selectedItem.y}
                          onChange={(e) =>
                            updateItem(selectedItem._id, {
                              y: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5"
                        />
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={rotateItem}
                        className="rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-medium text-white"
                      >
                        Rotate 90�
                      </button>
                      <button
                        type="button"
                        onClick={removeSelected}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700"
                      >
                        Remove item
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">Select a furniture image to edit.</p>
                )}

                <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                  <p>
                    <strong>Free space:</strong> {manualStats.freeSpace} sq ft
                  </p>
                  <p>
                    <strong>Status:</strong>{" "}
                    {manualStats.valid ? "Valid spacing/bounds" : "Invalid - check overlap/bounds"}
                  </p>
                </div>
                {!manualStats.valid ? (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-red-700">
                    {manualStats.issues.slice(0, 3).map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              {Array.from(new Set(manualLayout.map((x) => x.type))).map((type) => {
                const item = FURNITURE_MAP[type];
                if (!item) return null;
                return (
                  <span
                    key={type}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1"
                  >
                    <img src={item.image} alt={item.label} className="h-5 w-5 rounded" />
                    {item.label}
                  </span>
                );
              })}
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2">Furniture</th>
                    <th className="px-3 py-2">Position (x, y) ft</th>
                    <th className="px-3 py-2">Free space (option)</th>
                  </tr>
                </thead>
                <tbody>
                  {manualLayout.map((item) => (
                    <tr key={item._id} className="border-t border-slate-100">
                      <td className="px-3 py-2 capitalize">{FURNITURE_MAP[item.type]?.label || item.type}</td>
                      <td className="px-3 py-2">
                        ({item.x}, {item.y})
                      </td>
                      <td className="px-3 py-2">{manualStats.freeSpace} sq ft</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        <div className="mt-10 flex flex-wrap justify-between gap-3">
          <Link
            to="/furniture"
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-800 shadow-sm"
          >
            Back
          </Link>
          <button
            type="button"
            disabled={loading || !opts.length}
            onClick={next}
            className="rounded-xl bg-gradient-to-r from-blue-900 to-blue-800 px-6 py-2.5 text-sm font-semibold text-white shadow-md disabled:opacity-50"
          >
            Next &gt;
          </button>
        </div>
      </div>
    </AppShell>
  );
}
