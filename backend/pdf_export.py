"""PDF export using ReportLab: summary + simple layout diagram."""
from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas


def build_layout_pdf(doc: dict[str, Any]) -> bytes:
    """Build a PDF from a MongoDB layout document."""
    buf = BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    width, height = letter
    margin = 0.75 * inch
    y = height - margin

    c.setTitle("Furniture Layout Report")
    c.setFont("Helvetica-Bold", 16)
    c.setFillColor(colors.HexColor("#1e3a5f"))
    c.drawString(margin, y, "Furniture Layout Recommendation System")
    y -= 0.35 * inch

    c.setFont("Helvetica", 10)
    c.setFillColor(colors.black)
    room = doc.get("room") or {}
    c.drawString(margin, y, f"Room: {room.get('length', '?')} x {room.get('width', '?')} x {room.get('height', '?')} ft — shape: {room.get('shape', 'n/a')}")
    y -= 0.2 * inch
    c.drawString(margin, y, f"Free space (saved): {doc.get('free_space', 0)} sq ft")
    y -= 0.3 * inch

    furniture = doc.get("furniture") or []
    c.setFont("Helvetica-Bold", 12)
    c.drawString(margin, y, "Furniture list")
    y -= 0.22 * inch
    c.setFont("Helvetica", 9)
    for f in furniture:
        if not isinstance(f, dict):
            continue
        line = f"{f.get('type', '?')}: {f.get('length')} x {f.get('width')} ft, qty {f.get('quantity', 1)}"
        c.drawString(margin, y, line)
        y -= 0.16 * inch
        if y < margin + 2 * inch:
            c.showPage()
            y = height - margin

    opts = doc.get("generated_options") or []
    idx = int(doc.get("selected_index", 0))
    opt = opts[idx] if opts and idx < len(opts) else (opts[0] if opts else None)
    layout = (opt or {}).get("layout") if isinstance(opt, dict) else []

    y -= 0.15 * inch
    c.setFont("Helvetica-Bold", 12)
    c.drawString(margin, y, "Layout diagram (top view)")
    y -= 0.25 * inch

    # Simple diagram: scale room to a box on the page
    rl = float(room.get("length") or 1)
    rw = float(room.get("width") or 1)
    box_w = 4 * inch
    box_h = 3 * inch
    scale = min(box_w / rl, box_h / rw)
    draw_w = rl * scale
    draw_h = rw * scale
    ox = margin
    oy = y - draw_h

    c.setStrokeColor(colors.HexColor("#93c5fd"))
    c.setFillColor(colors.HexColor("#eff6ff"))
    c.rect(ox, oy, draw_w, draw_h, fill=1, stroke=1)

    labels = {
        "bed": "B",
        "sofa": "S",
        "table": "T",
        "chair": "C",
        "wardrobe": "W",
        "desk": "D",
        "tv_unit": "TV",
        "dining_table": "DT",
    }
    colors_map = {
        "bed": colors.HexColor("#1e40af"),
        "sofa": colors.HexColor("#2563eb"),
        "table": colors.HexColor("#60a5fa"),
        "chair": colors.HexColor("#0f766e"),
        "wardrobe": colors.HexColor("#334155"),
        "desk": colors.HexColor("#4f46e5"),
        "tv_unit": colors.HexColor("#0f172a"),
        "dining_table": colors.HexColor("#0891b2"),
    }

    for item in layout:
        if not isinstance(item, dict):
            continue
        ix = float(item.get("x", 0))
        iy = float(item.get("y", 0))
        il = float(item.get("length", 1))
        iw = float(item.get("width", 1))
        typ = str(item.get("type", ""))
        px = ox + ix * scale
        py = oy + iy * scale
        pw = il * scale
        ph = iw * scale
        c.setFillColor(colors_map.get(typ, colors.gray))
        c.rect(px, py, pw, ph, fill=1, stroke=0)
        c.setFillColor(colors.white)
        c.setFont("Helvetica-Bold", 8)
        c.drawCentredString(px + pw / 2, py + ph / 2 - 3, labels.get(typ, "?"))

    c.showPage()
    c.save()
    buf.seek(0)
    return buf.read()
