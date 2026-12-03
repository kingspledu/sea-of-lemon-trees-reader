import json
import re

with open(r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader\data\book_data.json", "r", encoding="utf-8") as f:
    book = json.load(f)

stats = []
for p in book["pages"]:
    pp = p["printed_page"]
    for si, st in enumerate(p["stanzas"]):
        lines = [l["plain"].strip() for l in st if l["plain"].strip()]
        txt = " ".join(lines)
        words = len(txt.split())
        sents = [x.strip() for x in re.split(r"(?<=[.!?])\s+", txt) if x.strip()]
        stats.append({
            "page": pp, "si": si + 1, "n_lines": len(lines), "n_words": words,
            "n_sents": len(sents), "txt": txt
        })

print("Total stanzas:", len(stats))
print("Lines: 1-2:", sum(1 for x in stats if x["n_lines"] <= 2),
      "| 3-5:", sum(1 for x in stats if 3 <= x["n_lines"] <= 5),
      "| 6-8:", sum(1 for x in stats if 6 <= x["n_lines"] <= 8),
      "| 9+:", sum(1 for x in stats if x["n_lines"] >= 9))
print("Sents: 1:", sum(1 for x in stats if x["n_sents"] == 1),
      "| 2:", sum(1 for x in stats if x["n_sents"] == 2),
      "| 3:", sum(1 for x in stats if x["n_sents"] == 3),
      "| 4+:", sum(1 for x in stats if x["n_sents"] >= 4))

multi = [x for x in stats if (x["n_sents"] >= 3 and x["n_words"] >= 28) or x["n_lines"] >= 9]
print(f"\n=== CANDIDATES FOR 2+ IMAGES ({len(multi)} stanzas) ===")
for x in multi[:20]:
    print(f"  p.{x['page']} S{x['si']} ({x['n_lines']}L, {x['n_words']}W, {x['n_sents']}S): {x['txt'][:125]}")

short = [x for x in stats if x["n_lines"] <= 2 and x["n_words"] <= 10]
print(f"\n=== VERY SHORT STANZAS (<=2 lines, <=10 words: {len(short)} stanzas) ===")
for x in short[:15]:
    print(f"  p.{x['page']} S{x['si']} ({x['n_lines']}L, {x['n_words']}W): {x['txt']}")
