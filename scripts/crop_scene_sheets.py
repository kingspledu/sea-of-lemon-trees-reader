import json
import os
from PIL import Image

SRC_DIR = r"C:\Users\고보민\.aside\u\0\sessions\2026-12-03_wpoLcN62YFyhDmZZ\scene_sheets"
BASE = r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader"
SCENES_JSON = os.path.join(BASE, "data", "scenes_option2.json")
RAW_DIR = os.path.join(BASE, "sheets_raw")
ILLUST_DIR = os.path.join(BASE, "illustrations")
MANIFEST_JS = os.path.join(BASE, "data", "illustrations_manifest.js")

os.makedirs(RAW_DIR, exist_ok=True)
os.makedirs(ILLUST_DIR, exist_ok=True)

with open(SCENES_JSON, "r", encoding="utf-8") as f:
    data = json.load(f)


def is_white_row(px, w, y, x0, x1, thresh=240):
    step = max(1, (x1 - x0) // 120)
    white = total = 0
    for x in range(x0, x1, step):
        r, g, b = px[x, y][:3]
        if r >= thresh and g >= thresh and b >= thresh:
            white += 1
        total += 1
    return (white / max(1, total)) > 0.90


def is_white_col(px, h, x, y0, y1, thresh=240):
    step = max(1, (y1 - y0) // 120)
    white = total = 0
    for y in range(y0, y1, step):
        r, g, b = px[x, y][:3]
        if r >= thresh and g >= thresh and b >= thresh:
            white += 1
        total += 1
    return (white / max(1, total)) > 0.90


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


def split_2x2_right_margin(im):
    w, h = im.size
    px = im.load()
    # Scan left from 91% width to cut off rightmost ~14% white watermark strip
    gx1 = int(w * 0.91)
    while gx1 > int(w * 0.65) and is_white_col(px, h, gx1 - 1, int(h * 0.08), int(h * 0.92)):
        gx1 -= 1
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

    vx = [x for x in range(int(gw * 0.43), int(gw * 0.57)) if is_white_col(gpx, gh, x, 5, gh - 5)]
    split_x = (vx[0] + vx[-1]) // 2 if vx else (gw // 2)

    hy = [y for y in range(int(gh * 0.43), int(gh * 0.57)) if is_white_row(gpx, gw, y, 5, gw - 5)]
    split_y = (hy[0] + hy[-1]) // 2 if hy else (gh // 2)

    boxes = [
        (0, 0, split_x, split_y),
        (split_x, 0, gw, split_y),
        (0, split_y, split_x, gh),
        (split_x, split_y, gw, gh),
    ]
    return [trim_white_edges(grid.crop(b), inset=3) for b in boxes]


cropped_now = 0
for sheet in data["sheets"]:
    sid = sheet["sheet_id"]
    src_p = os.path.join(SRC_DIR, f"{sid}.png")
    if not os.path.exists(src_p):
        continue
    # Skip if all scenes in this sheet are already cropped
    if all(os.path.exists(os.path.join(ILLUST_DIR, f"{sc_id}.png")) for sc_id in sheet["scene_ids"]):
        sheet["status"] = "done"
        continue

    im = Image.open(src_p).convert("RGB")
    im.save(os.path.join(RAW_DIR, f"{sid}.png"), "PNG")
    panels = split_2x2_right_margin(im)
    for sc_id, panel in zip(sheet["scene_ids"], panels):
        out_p = os.path.join(ILLUST_DIR, f"{sc_id}.png")
        panel.save(out_p, "PNG", optimize=True)
    sheet["status"] = "done"
    cropped_now += 1
    print(f"Cropped {sid} -> {sheet['scene_ids']}")

# Rebuild illustrations_manifest.js from all existing files in illustrations/
existing = {}
for fn in sorted(os.listdir(ILLUST_DIR)):
    if fn.endswith(".png"):
        existing[fn[:-4]] = True

with open(MANIFEST_JS, "w", encoding="utf-8") as f:
    f.write("window.GENERATED_SCENES = ")
    json.dump(existing, f)
    f.write(";\n")

with open(SCENES_JSON, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"Done! Newly cropped sheets: {cropped_now} | Total illustrated scenes live: {len(existing)} / {data['total_scenes']}")
