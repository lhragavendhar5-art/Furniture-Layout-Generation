import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Download, Plus } from "lucide-react";
import { AppShell } from "../components/AppShell.jsx";
import { useWizard } from "../context/WizardContext.jsx";
import * as api from "../services/api.js";

export function LayoutSummary() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    room,
    roomConfig,
    furniture,
    generatedOptions,
    selectedOptionIndex,
    freeSpace,
    setSavedLayoutId,
    savedLayoutId,
    resetWizard,
  } = useWizard();
  const saveAttempted = useRef(false);

  const [loading, setLoading] = useState(!!id);
  const [saved, setSaved] = useState(savedLayoutId);
  const [remote, setRemote] = useState(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const doc = await api.getLayout(id);
        if (cancelled) return;
        setRemote(doc);
        setSaved(doc.id);
        setSavedLayoutId(doc.id);
      } catch {
        if (!cancelled) navigate("/history");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, navigate, setSavedLayoutId]);

  useEffect(() => {
    if (id || savedLayoutId || saveAttempted.current) return;
    const opt = generatedOptions[selectedOptionIndex];
    if (!opt || !generatedOptions.length) return;
    saveAttempted.current = true;
    let cancelled = false;
    (async () => {
      const payload = {
        room: {
          length: Number(room.length),
          width: Number(room.width),
          height: Number(room.height),
          shape: room.shape,
        },
        room_config: { orientation: roomConfig.orientation },
        furniture: (furniture || []).map((r) => ({
          type: r.type,
          length: Number(r.length),
          width: Number(r.width),
          depth: Number(r.depth) || 1,
          quantity: Number(r.quantity) || 1,
          rotation: Number(r.rotation) || 0,
        })),
        generated_options: generatedOptions,
        selected_index: selectedOptionIndex,
        free_space: opt.free_space,
      };
      try {
        const { id: newId } = await api.saveLayout(payload);
        if (!cancelled) {
          setSaved(newId);
          setSavedLayoutId(newId);
        }
      } catch {
        saveAttempted.current = false;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    id,
    savedLayoutId,
    room,
    roomConfig.orientation,
    furniture,
    generatedOptions,
    selectedOptionIndex,
    setSavedLayoutId,
  ]);

  const docRoom = remote?.room || {
    length: room.length,
    width: room.width,
    height: room.height,
  };
  const itemsCount = remote
    ? (remote.furniture || []).reduce(
        (acc, f) => acc + (Number(f.quantity) || 1),
        0
      )
    : (furniture || []).reduce((acc, f) => acc + (Number(f.quantity) || 1), 0);
  const fs =
    remote != null
      ? Number(remote.free_space)
      : Number(
          generatedOptions[selectedOptionIndex]?.free_space ?? freeSpace
        );

  const download = async () => {
    const layoutId = saved || savedLayoutId;
    if (!layoutId) {
      alert("Saving… try again in a moment.");
      return;
    }
    try {
      const blob = await api.downloadLayoutPdf(layoutId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `layout-${layoutId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Could not download PDF.");
    }
  };

  const startNew = () => {
    resetWizard();
    navigate("/room");
  };

  if (loading) {
    return (
      <AppShell>
        <p className="text-slate-600">Loading summary…</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-lg text-center">
        <h1 className="text-2xl font-bold text-blue-950">Layout Summary</h1>
        <div className="mt-10 space-y-4 rounded-2xl border border-slate-200/80 bg-white p-8 text-left shadow-sm">
          <p className="text-slate-700">
            <span className="font-semibold text-slate-900">Room size:</span>{" "}
            {docRoom.length} ft × {docRoom.width} ft × {docRoom.height} ft
          </p>
          <p className="text-slate-700">
            <span className="font-semibold text-slate-900">Total items:</span>{" "}
            {itemsCount}
          </p>
          <p className="text-slate-700">
            <span className="font-semibold text-slate-900">Free space:</span>{" "}
            {fs} sq ft
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-900 to-blue-800 px-8 py-3 text-sm font-semibold text-white shadow-lg"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-blue-900 bg-white px-8 py-3 text-sm font-semibold text-blue-950 shadow-sm hover:bg-blue-50"
          >
            <Plus className="h-4 w-4" />
            Start New Project
          </button>
        </div>

        <div className="mt-10">
          <Link to="/home" className="text-sm font-medium text-blue-900 hover:underline">
            ← Back to dashboard
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
