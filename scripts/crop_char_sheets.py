import os
from PIL import Image

SRC_DIR = r"C:\Users\고보민\.aside\u\0\sessions\2026-12-03_wpoLcN62YFyhDmZZ\char_sheets"
BASE = r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader"
SHEET_DIR = os.path.join(BASE, "characters", "sheets")
PORTRAIT_DIR = os.path.join(BASE, "characters", "portraits")

os.makedirs(SHEET_DIR, exist_ok=True)
os.makedirs(PORTRAIT_DIR, exist_ok=True)

MAPPING = [
    ("char_sheet_01.png", ["roberto", "mama", "papa", "antonio"]),
    ("char_sheet_02.png", ["mercedes", "beatrice", "david", "carter"]),
    ("char_sheet_03.png", ["pancho", "dominga", "manuela", "enrique"]),
    ("char_sheet_04.png", ["mary", "socorro", "mr_green", "mrs_markland"]),
    ("char_sheet_05.png", ["father_mesny", "tio_tiburcio", "anastacio", "la_viuda_ramirez"]),
]


def is_white_row(px, w, y, x0, x1, thresh=242):
    step = max(1, (x1 - x0) // 120)
    white = 0
    total = 0
    for x in range(x0, x1, step):
        r, g, b = px[x, y][:3]
        if r >= thresh and g >= thresh and b >= thresh:
            white += 1
        total += 1
    return (white / max(1, total)) > 0.92


def is_white_col(px, h, x, y0, y1, thresh=242):
    step = max(1, (y1 - y0) // 120)
    white = 0
    total = 0
    for y in range(y0, y1, step):
        r, g, b = px[x, y][:3]
        if r >= thresh and g >= thresh and b >= thresh:
            white += 1
        total += 1
    return (white / max(1, total)) > 0.92


def trim_white_edges(im, inset=3):
    w, h = im.size
    px = im.load()
    x0, y0, x1, y1 = 0, 0, w, h
    while x0 < x1 - 10 and is_white_col(px, h, x0, y0, y1):
        x0 += 1
    while x1 > x0 + 10 and is_white_col(px, h, x1 - 1, y0, y1):
        x1 -= 1
    while y0 < y1 - 10 and is_white_row(px, w, y0, x0, x1):
        y0 += 1
    while y1 > y0 + 10 and is_white_row(px, w, y1 - 1, x0, x1):
        y1 -= 1
    return im.crop((
        min(x0 + inset, x1 - 1),
        min(y0 + inset, y1 - 1),
        max(x1 - inset, x0 + 1),
        max(y1 - inset, y0 + 1),
    ))


def split_2x2_with_right_margin(im):
    w, h = im.size
    # First discard the rightmost 12% watermark strip safely, then find exact right edge of grid
    px = im.load()
    search_right = int(w * 0.91)
    # Scan left from search_right to find non-white right edge of the 2x2 grid
    gx1 = search_right
    while gx1 > int(w * 0.65) and is_white_col(px, h, gx1 - 1, int(h * 0.08), int(h * 0.92)):
        gx1 -= 1

    # Left, top, bottom edges of the 2x2 grid
    gx0 = 0
    while gx0 < int(w * 0.15) and is_white_col(px, h, gx0, int(h * 0.08), int(h * 0.92)):
        gx0 += 1
    gy0 = 0
    while gy0 < int(h * 0.15) and is_white_row(px, w, gy0, gx0, gx1):
        gy0 += 1
    gy1 = h
    while gy1 > int(h * 0.85) and is_white_row(px, w, gy1 - 1, gx0, gx1):
        gy1 -= 1

    grid = im.crop((gx0, gy0, gx1, gy1))
    gw, gh = grid.size
    gpx = grid.load()

    # Find vertical center gutter near gw/2
    mid_x = gw // 2
    vx_candidates = [x for x in range(int(gw * 0.44), int(gw * 0.56)) if is_white_col(gpx, gh, x, 5, gh - 5)]
    if vx_candidates:
        split_x = (vx_candidates[0] + vx_candidates[-1]) // 2
    else:
        split_x = mid_x

    # Find horizontal center gutter near gh/2
    mid_y = gh // 2
    hy_candidates = [y for y in range(int(gh * 0.44), int(gh * 0.56)) if is_white_row(gpx, gw, y, 5, gw - 5)]
    if hy_candidates:
        split_y = (hy_candidates[0] + hy_candidates[-1]) // 2
    else:
        split_y = mid_y

    boxes = [
        (0, 0, split_x, split_y),         # Top-Left
        (split_x, 0, gw, split_y),        # Top-Right
        (0, split_y, split_x, gh),        # Bottom-Left
        (split_x, split_y, gw, gh),       # Bottom-Right
    ]
    panels = [trim_white_edges(grid.crop(b), inset=3) for b in boxes]
    return (gx0, gy0, gx1, gy1), panels


for filename, char_ids in MAPPING:
    raw_path = os.path.join(SRC_DIR, filename)
    im = Image.open(raw_path).convert("RGB")
    im.save(os.path.join(SHEET_DIR, filename), "PNG")
    bbox, panels = split_2x2_with_right_margin(im)
    print(f"{filename}: orig={im.size}, grid_bbox={bbox}")
    for cid, panel in zip(char_ids, panels):
        out_p = os.path.join(PORTRAIT_DIR, f"{cid}.png")
        panel.save(out_p, "PNG")
        print(f"   -> {cid}.png {panel.size}")
