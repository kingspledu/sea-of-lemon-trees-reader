import json
import os
import re
from collections import Counter

BASE = r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader"
BATCH_DIR = os.path.join(BASE, "data", "vocab_batches")
BOOK_PATH = os.path.join(BASE, "data", "book_data.json")
OUT_JSON = os.path.join(BASE, "data", "vocab_data.json")
OUT_JS = os.path.join(BASE, "data", "vocab_data.js")

with open(BOOK_PATH, "r", encoding="utf-8") as f:
    book = json.load(f)

vocab_dict = {}
for i in range(1, 11):
    with open(os.path.join(BATCH_DIR, f"in_{i:02d}.json"), "r", encoding="utf-8") as fi:
        in_items = json.load(fi)
    with open(os.path.join(BATCH_DIR, f"out_{i:02d}.json"), "r", encoding="utf-8") as fo:
        out_items = json.load(fo)
    assert len(in_items) == len(out_items), f"Batch {i} count mismatch"
    for inp, out in zip(in_items, out_items):
        w = out["w"]
        vocab_dict[w] = {
            "w": w,
            "display": out["display"],
            "lemma": out.get("lemma", ""),
            "pos": out["pos"],
            "level": out["level"],
            "pron": out.get("pron", ""),
            "ko": out["ko"],
            "en": out["en"],
            "pages": inp["pages"]
        }

# Build page-ordered word lists (preserving order of first appearance on each page!)
token_re = re.compile(r"[A-Za-zÁÉÍÓÚÑáéíóúñüÜ]+(?:['’-][A-Za-zÁÉÍÓÚÑáéíóúñüÜ]+)*")
by_page = {}
for page in book["pages"]:
    pp = str(page["printed_page"])
    seen = []
    seen_set = set()
    for stanza in page["stanzas"]:
        for line in stanza:
            for raw in token_re.findall(line["plain"]):
                norm = raw.lower().replace("’", "'")
                if norm.endswith("'s") and norm[:-2] in vocab_dict:
                    norm = norm[:-2]
                if norm in vocab_dict and norm not in seen_set:
                    seen_set.add(norm)
                    seen.append(norm)
    by_page[pp] = seen

# Curated multi-word Spanish expressions & key idioms
phrases = [
    {"phrase": "las raíces de mí familia", "pron": "lahs rah-EE-sez deh mee fah-MEE-lyah", "level": "ES", "ko": "우리 가족의 뿌리", "en": "Spanish for 'the roots of my family'", "pages": [1]},
    {"phrase": "salvia blanca", "pron": "SAHL-vyah BLAHN-kah", "level": "ES", "ko": "하얀 세이지(야생 허브)", "en": "white sage, a sweet-smelling wild plant", "pages": [2]},
    {"phrase": "el Día de la Virgen de Guadalupe", "pron": "ehl DEE-ah deh lah VEER-hen deh gwah-dah-LOO-peh", "level": "ES", "ko": "과달루페 성모 축일 (12월 12일)", "en": "a special Mexican holiday honoring the Virgin of Guadalupe", "pages": [8, 16]},
    {"phrase": "la colonia", "pron": "lah koh-LOH-nyah", "level": "ES", "ko": "라 콜로니아 (멕시코계 이웃 마을)", "en": "the Mexican-American neighborhood where Roberto lives", "pages": [13, 28, 45, 59, 98]},
    {"phrase": "el bebé", "pron": "ehl beh-BEH", "level": "ES", "ko": "막내아기 (집안의 막내)", "en": "Spanish for 'the baby' (the youngest child)", "pages": [10]},
    {"phrase": "mis tíos y tías", "pron": "mees TEE-ohs ee TEE-ahs", "level": "ES", "ko": "나의 삼촌들과 이모·고모들", "en": "Spanish for 'my uncles and aunts'", "pages": [20]},
    {"phrase": "las posadas", "pron": "lahs poh-SAH-dahs", "level": "ES", "ko": "라스 포사다스 (크리스마스 9일 밤 행렬 축제)", "en": "nine nights of Christmas candlelight walks and songs", "pages": [40, 45]},
    {"phrase": "¡No quiero oro, no quiero plata, yo lo que quiero es romper la piñata!", "pron": "noh KYEH-roh OH-roh, noh KYEH-roh PLAH-tah, yoh loh keh KYEH-roh ehs rohm-PEHR lah pee-NYAH-tah", "level": "ES", "ko": "금도 은도 필요 없어, 내가 원하는 건 피냐타를 깨는 거야!", "en": "a fun piñata song: 'I don't want gold or silver, I want to break the piñata!'", "pages": [50]},
    {"phrase": "el Día de los Reyes", "pron": "ehl DEE-ah deh lohs REH-yes", "level": "ES", "ko": "동방박사의 날 (1월 6일 명절)", "en": "Three Kings' Day, a holiday celebrated on January 6", "pages": [75, 76]},
    {"phrase": "Lo siento en mis huesos", "pron": "loh SYEN-toh ehn mees WEH-sohs", "level": "ES", "ko": "내 뼈마디로 느껴져", "en": "Spanish for 'I feel it in my bones'", "pages": [79]},
    {"phrase": "no puede ser, pero sí es", "pron": "noh PWEH-deh sehr, PEH-roh see ehs", "level": "ES", "ko": "그럴 리가 없는데, 정말 그렇구나", "en": "Spanish for 'it cannot be, yet it is'", "pages": [100]},
    {"phrase": "flour sack", "pron": "FLOU-er sak", "level": "L2", "ko": "밀가루 자루 (천으로 재활용)", "en": "a cloth bag that held flour, reused to make curtains", "pages": [1]},
    {"phrase": "index finger", "pron": "IN-deks FING-ger", "level": "L1", "ko": "검지 손가락", "en": "the pointer finger next to your thumb", "pages": [3]},
    {"phrase": "wingtip shoes", "pron": "WING-tip shooz", "level": "L2", "ko": "윙팁 가죽 구두", "en": "fancy leather dress shoes with a pointed toe pattern", "pages": [100]}
]

levels = Counter(v["level"] for v in vocab_dict.values())
pron_count = sum(1 for v in vocab_dict.values() if v["pron"])
missing_es_pn_pron = [k for k, v in vocab_dict.items() if v["level"] in ("ES", "PN", "L3") and not v["pron"]]

payload = {
    "stats": {
        "total_words": len(vocab_dict),
        "total_phrases": len(phrases),
        "with_pron": pron_count,
        "levels": dict(levels)
    },
    "dict": vocab_dict,
    "byPage": by_page,
    "phrases": phrases
}

with open(OUT_JSON, "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write("window.VOCAB_DATA = ")
    json.dump(payload, f, ensure_ascii=False)
    f.write(";\n")

print("Merged vocab_data.js successfully!")
print("Stats:", payload["stats"])
print("Missing ES/PN/L3 pron:", len(missing_es_pn_pron), missing_es_pn_pron[:10])
