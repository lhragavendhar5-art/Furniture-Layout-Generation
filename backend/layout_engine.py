"""
2D furniture placement engine: grid-style packing with minimum spacing.

Room and furniture dimensions are in **feet**. Minimum gap between items is **1 meter**
(~3.28084 ft) as specified.
"""
from __future__ import annotations

import random
from dataclasses import dataclass
from typing import Literal

from models import (
    FurnitureItemIn,
    LayoutOption,
    PlacedItem,
    RoomDetails,
)

# 1 meter in feet (for minimum spacing between furniture pieces)
METER_TO_FEET = 3.28084
MIN_GAP_FT = METER_TO_FEET

# Search step on the floor grid (feet)
STEP_FT = 0.25


@dataclass
class Rect:
    x: float
    y: float
    length: float
    width: float


def _fits_room(r: Rect, room_l: float, room_w: float) -> bool:
    return r.x >= 0 and r.y >= 0 and r.x + r.length <= room_l and r.y + r.width <= room_w


def _separated_by_gap(a: Rect, b: Rect, gap: float) -> bool:
    """Axis-aligned rectangles have at least `gap` between edges (no overlap)."""
    return (
        (a.x + a.length + gap <= b.x)
        or (b.x + b.length + gap <= a.x)
        or (a.y + a.width + gap <= b.y)
        or (b.y + b.width + gap <= a.y)
    )


def _footprint_for_item(
    item: FurnitureItemIn, rotation_deg: int
) -> tuple[float, float]:
    """Return (length, width) on the floor after rotation (0 or 90)."""
    L, W = float(item.length), float(item.width)
    if rotation_deg % 180 == 90:
        return W, L
    return L, W


def _expand_items(furniture: list[FurnitureItemIn]) -> list[tuple[str, float, float, int]]:
    """Flatten quantity into individual pieces with type and footprint rotation hint."""
    out: list[tuple[str, float, float, int]] = []
    for f in furniture:
        fl, fw = _footprint_for_item(f, f.rotation)
        for _ in range(f.quantity):
            out.append((f.type, fl, fw, f.rotation))
    return out


def _try_place_greedy(
    room: RoomDetails,
    pieces: list[tuple[str, float, float, int]],
    *,
    scan_x_first: bool,
    reverse_scan: bool,
    seed: int,
) -> tuple[list[PlacedItem], bool]:
    """
    Greedy placement: scan positions on a grid; place each piece if it fits with gap.
    Returns (placements, all_placed).
    """
    rng = random.Random(seed)
    room_l, room_w = float(room.length), float(room.width)
    placed_rects: list[Rect] = []
    placed_items: list[PlacedItem] = []

    # Largest-first packing; shuffle ties with `seed` so strategies differ
    indexed = list(enumerate(pieces))
    indexed.sort(key=lambda t: -(t[1][1] * t[1][2]))
    buckets: dict[float, list[int]] = {}
    for orig_idx, p in indexed:
        a = round(p[1] * p[2], 6)
        buckets.setdefault(a, []).append(orig_idx)
    new_order: list[int] = []
    for a in sorted(buckets.keys(), reverse=True):
        rng.shuffle(buckets[a])
        new_order.extend(buckets[a])

    for idx in new_order:
        typ, fl, fw, rot = pieces[idx]
        found = False
        xs = _frange(0, max(STEP_FT, room_l - fl + STEP_FT), STEP_FT)
        ys = _frange(0, max(STEP_FT, room_w - fw + STEP_FT), STEP_FT)
        if reverse_scan:
            xs = list(reversed(xs))
            ys = list(reversed(ys))
        if not scan_x_first:
            # iterate y outer, x inner
            outer, inner = ys, xs
        else:
            outer, inner = xs, ys

        for o in outer:
            for i in inner:
                if scan_x_first:
                    x, y = o, i
                else:
                    x, y = i, o
                cand = Rect(x=x, y=y, length=fl, width=fw)
                if not _fits_room(cand, room_l, room_w):
                    continue
                ok = True
                for pr in placed_rects:
                    if not _separated_by_gap(cand, pr, MIN_GAP_FT):
                        ok = False
                        break
                if ok:
                    placed_rects.append(cand)
                    placed_items.append(
                        PlacedItem(
                            type=typ,
                            x=round(x, 2),
                            y=round(y, 2),
                            rotation=rot,
                            length=round(fl, 2),
                            width=round(fw, 2),
                        )
                    )
                    found = True
                    break
            if found:
                break

        if not found:
            return placed_items, False

    return placed_items, True


def _frange(start: float, stop: float, step: float) -> list[float]:
    out = []
    x = start
    while x < stop - 1e-9:
        out.append(round(x, 4))
        x += step
    return out


def _total_footprint_area(pieces: list[tuple[str, float, float, int]]) -> float:
    s = 0.0
    for _, fl, fw, _ in pieces:
        s += fl * fw
    return s


def _score_layout(
    room: RoomDetails, placed: list[PlacedItem], valid: bool
) -> float:
    """Space utilization: fraction of floor area covered by furniture (higher = denser)."""
    room_area = float(room.length) * float(room.width)
    if room_area <= 0:
        return 0.0
    used = sum(p.length * p.width for p in placed)
    utilization = used / room_area
    if not valid:
        return max(0.0, utilization * 0.3)
    return min(1.0, utilization)


def _free_space(room: RoomDetails, placed: list[PlacedItem]) -> float:
    room_area = float(room.length) * float(room.width)
    used = sum(p.length * p.width for p in placed)
    return max(0.0, round(room_area - used, 2))


def generate_layout_options(
    room: RoomDetails,
    furniture: list[FurnitureItemIn],
    orientation: Literal["north", "south", "east", "west"] = "north",
) -> list[LayoutOption]:
    """
    Produce up to three distinct layout options with scores.

    Orientation nudges scan order so options differ slightly for demos / viva.
    """
    pieces = _expand_items(furniture)
    if not pieces:
        room_area = float(room.length) * float(room.width)
        return [
            LayoutOption(
                layout=[],
                free_space=round(room_area, 2),
                valid=True,
                score=0.0,
            )
        ] * 3

    strategies = [
        (True, False, 42 + hash(orientation) % 100),
        (False, True, 7),
        (True, True, 99),
    ]

    options: list[LayoutOption] = []
    for scan_x_first, reverse_scan, seed in strategies:
        placed, ok = _try_place_greedy(
            room,
            pieces,
            scan_x_first=scan_x_first,
            reverse_scan=reverse_scan,
            seed=seed,
        )
        fs = _free_space(room, placed)
        sc = _score_layout(room, placed, ok)
        options.append(
            LayoutOption(
                layout=placed,
                free_space=fs,
                valid=ok,
                score=round(sc, 4),
            )
        )

    # Rank: valid first, then by score desc, then by more free space (user may prefer)
    options.sort(key=lambda o: (o.valid, o.score, -o.free_space), reverse=True)

    # De-duplicate similar layouts (same positions)
    unique: list[LayoutOption] = []
    seen: set[str] = set()
    for o in options:
        key = "|".join(f"{p.x},{p.y},{p.type}" for p in sorted(o.layout, key=lambda x: (x.type, x.x, x.y)))
        if key not in seen:
            seen.add(key)
            unique.append(o)

    # If fewer than 3 unique, jitter seed and try again
    attempt = 0
    while len(unique) < 3 and attempt < 5:
        attempt += 1
        placed, ok = _try_place_greedy(
            room,
            pieces,
            scan_x_first=attempt % 2 == 0,
            reverse_scan=True,
            seed=1000 + attempt * 17,
        )
        fs = _free_space(room, placed)
        sc = _score_layout(room, placed, ok)
        opt = LayoutOption(
            layout=placed,
            free_space=fs,
            valid=ok,
            score=round(sc, 4),
        )
        key = "|".join(f"{p.x},{p.y},{p.type}" for p in sorted(opt.layout, key=lambda x: (x.type, x.x, x.y)))
        if key not in seen:
            seen.add(key)
            unique.append(opt)

    # Pad to 3 options by repeating best if needed (still valid API contract)
    while len(unique) < 3 and unique:
        unique.append(unique[0])

    return unique[:3]
