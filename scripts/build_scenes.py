import json
import os

BASE = r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader"
BOOK_PATH = os.path.join(BASE, "data", "book_data.json")
SCENES_PATH = os.path.join(BASE, "data", "scenes.json")

with open(BOOK_PATH, "r", encoding="utf-8") as f:
    book = json.load(f)

scenes = []
scene_num = 0
current_section = ""

for page in book["pages"]:
    pp = page["printed_page"]
    if page.get("section_title"):
        current_section = page["section_title"]

    for si, stanza in enumerate(page["stanzas"]):
        scene_num += 1
        plain_text = " ".join(line["plain"].strip() for line in stanza if line.get("plain"))
        scenes.append({
            "scene_id": f"s{scene_num:03d}",
            "scene_num": scene_num,
            "printed_page": pp,
            "stanza_index": si,
            "section_title": current_section,
            "plain_text": plain_text,
            "lines": stanza,
            "image_path": f"illustrations/s{scene_num:03d}.png",
            "prompt": ""
        })

# Group into 2x2 sheets (4 scenes per sheet)
sheets = []
for i in range(0, len(scenes), 4):
    chunk = scenes[i:i + 4]
    sheet_num = (i // 4) + 1
    sheets.append({
        "sheet_id": f"sheet_{sheet_num:03d}",
        "sheet_num": sheet_num,
        "scene_ids": [s["scene_id"] for s in chunk],
        "printed_pages": sorted(list({s["printed_page"] for s in chunk})),
        "raw_path": f"sheets_raw/sheet_{sheet_num:03d}.png",
        "status": "pending"
    })

out = {
    "title": book["title"],
    "subtitle": book["subtitle"],
    "total_scenes": len(scenes),
    "total_sheets": len(sheets),
    "style_bible": (
        "Warm, lyrical 1930s Southern California historical picture-book illustration in soft watercolor, "
        "gouache, and delicate colored-pencil ink linework; golden California sunlight, rich lemon yellows, "
        "olive greens, warm terracotta earth, and gentle nostalgic atmosphere. "
        "Consistent main character: Roberto Alvarez, a 12-year-old Mexican-American boy with warm brown skin, "
        "short dark slightly tousled hair, expressive dark brown eyes, wearing a simple 1930s collared button-up "
        "shirt with rolled sleeves, suspenders or worn trousers, and scuffed leather shoes. "
        "No text, no letters, no speech bubbles, no captions inside any illustration."
    ),
    "scenes": scenes,
    "sheets": sheets
}

with open(SCENES_PATH, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)

print(f"Created {len(scenes)} scenes across {len(sheets)} 2x2 sheets -> {SCENES_PATH}")
for s in scenes[:6]:
    print(f"  {s['scene_id']} (p.{s['printed_page']}): {s['plain_text'][:85]}")
