import json
import os
import re

BASE = r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader"
BOOK_PATH = os.path.join(BASE, "data", "book_data.json")
CHAR_PATH = os.path.join(BASE, "data", "characters.json")
OUT_JSON = os.path.join(BASE, "data", "scenes_option2.json")
OUT_JS = os.path.join(BASE, "data", "scenes_data.js")
MANIFEST_JS = os.path.join(BASE, "data", "illustrations_manifest.js")

with open(BOOK_PATH, "r", encoding="utf-8") as f:
    book = json.load(f)
with open(CHAR_PATH, "r", encoding="utf-8") as f:
    char_data = json.load(f)

CHARS = char_data["characters"]

BG_TOKENS = {
    "orchard": "sunlit rows of glossy green lemon trees studded with bright yellow lemons and cream blossoms atop a 1930s Southern California mesa, foothills of Mount Miguel and Pacific Ocean in the distance",
    "school_ext": "1930s Lemon Grove Grammar School exterior, warm cream stucco single-story schoolhouse with five concrete front entrance steps, flagpole, and sunny dirt yard",
    "classroom": "1930s rural California elementary classroom interior, vintage wooden desks, dark slate chalkboard, tall sunlit windows looking out onto green lemon trees",
    "schoolyard": "1930s rural California elementary schoolyard, shaded wooden benches under leafy trees and dusty sun-baked dirt playfield bordered by lemon groves",
    "walk_home": "dusty 1930s rural California Main Street and unpaved lane toward la colonia, iconic massive lone giant pine tree at the fork and nearby iron railroad tracks",
    "colonia_ext": "1930s la colonia Mexican-American neighborhood in Lemon Grove, modest wooden clapboard cottages, dirt yard, clothesline with drying white laundry, warm family patio",
    "house_int": "humble warm 1930s Alvarez family wooden home interior, rustic kitchen dining table with newspapers or cozy wooden bedroom window with sheer white flour-sack curtains",
    "church": "1930s St. Theresa of the Child Jesus Spanish Mission white stucco Catholic church on Lemon Avenue, arched wooden doorway and sunlit interior with dark wooden pews",
    "dust_bowl": "1930s dry empty dirt lot nicknamed the Dust Bowl near la colonia, sun-baked reddish-tan bare earth kicking up dust and scraggly shade trees",
    "olive_st": "1930s Olive Street construction site and plain unpainted barn-like two-room wooden segregated schoolhouse on a bare dusty lot"
}

def pick_location(pp, text, section):
    t = (text + " " + (section or "")).lower()
    if any(k in t for k in ["chalkboard", "mrs. markland", "ruler", "subtraction", "classroom", "desk", "pencils", "bell rings"]):
        return "classroom"
    if any(k in t for k in ["burrito", "lunch", "ball?", "recess"]):
        return "schoolyard"
    if any(k in t for k in ["olive street", "hammers", "building something", "barn", "caballeriza"]):
        return "olive_st"
    if any(k in t for k in ["mr. green", "climb the steps", "uno dos tres", "wingtip", "school"]):
        return "school_ext" if pp >= 80 or "steps" in t or "office" not in t else "classroom"
    if any(k in t for k in ["st. theresa", "father mesny", "mass", "pews", "church", "virgen"]):
        return "church"
    if any(k in t for k in ["dust bowl", "scraggly", "empty lot", "games in the lot", "four crows", "kicks up puffs of dirt"]):
        return "dust_bowl"
    if any(k in t for k in ["giant pine", "main street", "walk home", "trains go west", "railroad"]):
        return "walk_home"
    if any(k in t for k in ["laundry", "clothespin", "piñata", "posadas", "guitar", "colonia", "christmas", "yard", "stars twinkle"]):
        return "colonia_ext"
    if any(k in t for k in ["curtains", "window", "kitchen", "dinner", "newspaper", "dress shirt", "joseph costume", "pin between her teeth", "sewing", "table", "bedroom"]):
        return "house_int"
    if any(k in t for k in ["lemon", "mesa", "quarry", "romerillo", "salvia", "yarrow", "pacific"]):
        return "orchard"
    # Page-range fallback
    if pp <= 2: return "orchard"
    if pp <= 4: return "classroom"
    if pp <= 8: return "schoolyard"
    if pp <= 14: return "walk_home"
    if pp <= 19: return "colonia_ext"
    if pp <= 27: return "house_int"
    if pp <= 36: return "church"
    if pp <= 44: return "house_int"
    if pp <= 59: return "colonia_ext"
    if pp <= 69: return "dust_bowl"
    if pp <= 79: return "house_int"
    if pp <= 83: return "olive_st"
    if pp <= 93: return "house_int"
    if pp <= 96: return "walk_home"
    return "school_ext"

def detect_characters(text):
    found = []
    # Explicit names
    name_map = [
        ("Roberto", r"\b(Roberto|I|my|me)\b"),
        ("Mamá", r"\b(Mamá|mamá|Señora Alvarez)\b"),
        ("Papá", r"\b(Papá|papá|Mr\. Alvarez)\b"),
        ("Antonio", r"\bAntonio\b"),
        ("Mercedes", r"\bMercedes\b"),
        ("Beatrice", r"\bBeatrice\b"),
        ("David", r"\b(David|Mr\. Ruiz)\b"),
        ("Carter", r"\bCarter\b"),
        ("Pancho", r"\bPancho\b"),
        ("Dominga", r"\bDominga\b"),
        ("Manuela", r"\bManuela\b"),
        ("Mary", r"\bMary\b"),
        ("Socorro", r"\bSocorro\b"),
        ("Enrique", r"\bEnrique\b"),
        ("Mr. Green", r"\bMr\. Green\b"),
        ("Mrs. Markland", r"\bMrs\. Markland\b"),
        ("Father Mesny", r"\bFather Mesny\b"),
        ("Tío Tiburcio", r"\bTío Tiburcio\b"),
        ("Anastácio", r"\b(Anastácio|ANASTÁCIO)\b"),
        ("La Viuda Ramírez", r"\b(Viuda Ramírez|RAMÍREZ|Ramírez)\b"),
    ]
    for cname, pat in name_map:
        if re.search(pat, text):
            found.append(cname)
    # Cap at 4 main characters per single panel prompt for clarity
    return found[:4]

def split_stanza_option2(stanza):
    """Option 2: Keep short stanzas as 1 scene; split multi-sentence long stanzas at line boundaries."""
    if len(stanza) < 5:
        return [stanza]
    total_words = sum(len(l["plain"].split()) for l in stanza)
    if total_words < 24:
        return [stanza]

    chunks = []
    cur = []
    cur_words = 0
    for idx, line in enumerate(stanza):
        cur.append(line)
        cur_words += len(line["plain"].split())
        txt = line["plain"].strip()
        ends_sent = bool(re.search(r'[.!?][”"\']*$', txt))
        remaining_lines = len(stanza) - 1 - idx
        remaining_words = sum(len(l["plain"].split()) for l in stanza[idx + 1:])
        # Split when we have a complete sentence beat of >= 10 words and >= 2 lines left
        if ends_sent and cur_words >= 10 and remaining_lines >= 2 and remaining_words >= 8:
            chunks.append(cur)
            cur = []
            cur_words = 0
    if cur:
        chunks.append(cur)
    return chunks

scenes = []
scene_num = 0
current_section = ""

for page in book["pages"]:
    pp = page["printed_page"]
    if page.get("section_title"):
        current_section = page["section_title"]

    for si, stanza in enumerate(page["stanzas"]):
        sub_chunks = split_stanza_option2(stanza)
        for ci, lines in enumerate(sub_chunks):
            scene_num += 1
            plain_text = " ".join(l["plain"].strip() for l in lines if l.get("plain"))
            loc_key = pick_location(pp, plain_text, current_section)
            chars_in_scene = detect_characters(plain_text)

            # Build concise, rich photorealistic panel description
            char_desc_parts = []
            for cn in chars_in_scene:
                tok = CHARS.get(cn, {}).get("prompt_token", cn)
                # Keep concise visual core
                char_desc_parts.append(tok)
            char_str = "; ".join(char_desc_parts) if char_desc_parts else "environmental atmospheric shot with no people or Roberto subtly observing"
            height_note = ""
            if "Dominga" in chars_in_scene and "Manuela" in chars_in_scene:
                height_note = " (Dominga is noticeably tall while petite 8yo Manuela barely reaches her shoulders)"
            elif "Mr. Green" in chars_in_scene and any(c in chars_in_scene for c in ["Roberto", "David", "Carter", "Pancho"]):
                height_note = " (tall adult principal Mr. Green towering over the 12-year-old boys)"

            scene_prompt = (
                f"Cinematic 1930s 35mm film still depicting: \"{plain_text}\". "
                f"Setting: {BG_TOKENS[loc_key]}. "
                f"Characters: {char_str}{height_note}."
            )

            scenes.append({
                "scene_id": f"s{scene_num:03d}",
                "scene_num": scene_num,
                "printed_page": pp,
                "stanza_index": si,
                "chunk_index": ci,
                "is_stanza_start": (ci == 0),
                "is_stanza_end": (ci == len(sub_chunks) - 1),
                "section_title": current_section,
                "location": loc_key,
                "characters": chars_in_scene,
                "plain_text": plain_text,
                "lines": lines,
                "image_path": f"illustrations/s{scene_num:03d}.png",
                "prompt": scene_prompt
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
    "mode": "option_2_sentence_split",
    "style": "Photorealistic 35mm Kodak film photography, 1930-1931 rural Southern California, warm natural golden light, authentic period wardrobe and architecture",
    "total_scenes": len(scenes),
    "total_sheets": len(sheets),
    "scenes": scenes,
    "sheets": sheets
}

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)

# Lightweight JS for browser reader (grouped by printed_page)
by_page = {}
for s in scenes:
    by_page.setdefault(str(s["printed_page"]), []).append({
        "scene_id": s["scene_id"],
        "is_stanza_start": s["is_stanza_start"],
        "is_stanza_end": s["is_stanza_end"],
        "image_path": s["image_path"],
        "lines": s["lines"]
    })

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write("window.SCENES_BY_PAGE = ")
    json.dump(by_page, f, ensure_ascii=False)
    f.write(";\n")

# Create initial empty manifest if not existing
if not os.path.exists(MANIFEST_JS):
    with open(MANIFEST_JS, "w", encoding="utf-8") as f:
        f.write("window.GENERATED_SCENES = {};\n")

print(f"Option 2 built: {len(scenes)} scenes across {len(sheets)} 2x2 sheets!")
for p in [1, 3, 5]:
    ps = [s for s in scenes if s["printed_page"] == p]
    print(f"  Page {p}: {len(ps)} scenes -> {[s['scene_id'] for s in ps]}")
