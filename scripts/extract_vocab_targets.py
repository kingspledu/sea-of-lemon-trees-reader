import json
import os
import re

BASE = r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader"
BOOK_PATH = os.path.join(BASE, "data", "book_data.json")
BATCH_DIR = os.path.join(BASE, "data", "vocab_batches")
os.makedirs(BATCH_DIR, exist_ok=True)

with open(BOOK_PATH, "r", encoding="utf-8") as f:
    book = json.load(f)

# Ultra-basic Lexile < 150 sight/function words to exclude
BASIC_SIGHT = {
    "a","an","the","and","or","but","in","on","at","to","of","for","with","by","from","as","up","down","out","off","over","into",
    "i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","its","our","their",
    "is","am","are","was","were","be","been","being","have","has","had","do","does","did","will","would","can","could","may","might","must",
    "this","that","these","those","here","there","where","when","what","who","why","how","all","some","no","not","yes","if","so","too","very",
    "one","two","three","four","five","six","seven","eight","nine","ten","big","small","good","bad","new","old","long","little","red","blue","green","yellow","white","black",
    "go","come","see","look","make","get","give","take","say","says","said","ask","asks","tell","know","like","want","play","run","walk","sit","stand","eat","day","night","time","home","man","boy","girl","mom","dad","sun","sky","way","back","now","then","just","only","more","much","many","about","after","before","again","away","around","because","than","well","still","even",
    "don't","doesn't","didn't","can't","won't","it's","i'm","i'll","i've","he's","she's","we're","they're","that's","what's","there's",
    "mrs","mr","st"
}

entries = {}
token_re = re.compile(r"[A-Za-zÁÉÍÓÚÑáéíóúñüÜ]+(?:['’-][A-Za-zÁÉÍÓÚÑáéíóúñüÜ]+)*")

for page in book["pages"]:
    pp = page["printed_page"]
    for stanza in page["stanzas"]:
        stanza_txt = " ".join(l["plain"].strip() for l in stanza if l.get("plain"))
        for line in stanza:
            for raw in token_re.findall(line["plain"]):
                norm = raw.lower().replace("’", "'")
                # Strip possessive 's for lookup unless it's a contraction
                if norm.endswith("'s") and norm not in BASIC_SIGHT:
                    norm = norm[:-2]
                    raw_clean = re.sub(r"[’']s$", "", raw)
                else:
                    raw_clean = raw
                if len(norm) <= 1 or norm in BASIC_SIGHT:
                    continue
                if norm not in entries:
                    entries[norm] = {
                        "w": norm,
                        "sample_form": raw_clean,
                        "pages": [],
                        "context": stanza_txt[:180]
                    }
                if pp not in entries[norm]["pages"]:
                    entries[norm]["pages"].append(pp)

sorted_keys = sorted(entries.keys())
all_items = [entries[k] for k in sorted_keys]

# Split into 10 even batches
N_BATCHES = 10
chunk_size = (len(all_items) + N_BATCHES - 1) // N_BATCHES
for i in range(N_BATCHES):
    chunk = all_items[i * chunk_size : (i + 1) * chunk_size]
    out_p = os.path.join(BATCH_DIR, f"in_{i+1:02d}.json")
    with open(out_p, "w", encoding="utf-8") as f:
        json.dump(chunk, f, ensure_ascii=False, indent=2)

print(f"Extracted {len(all_items)} Lexile 150+ words (incl. proper nouns & Spanish) into {N_BATCHES} batches (~{chunk_size}/batch)")
