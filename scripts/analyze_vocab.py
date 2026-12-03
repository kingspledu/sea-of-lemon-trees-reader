import json
import re
from collections import Counter

with open(r"C:\Users\고보민\.gemini\antigravity\scratch\sea-of-lemon-trees-reader\data\book_data.json", "r", encoding="utf-8") as f:
    book = json.load(f)

words = Counter()
word_pages = {}
for p in book["pages"]:
    pp = p["printed_page"]
    for s in p["stanzas"]:
        for l in s:
            for w in re.findall(r"[A-Za-zÁÉÍÓÚÑáéíóúñüÜ]+(?:['’-][A-Za-zÁÉÍÓÚÑáéíóúñüÜ]+)*", l["plain"]):
                wl = w.lower().replace("’", "'")
                words[wl] += 1
                word_pages.setdefault(wl, set()).add(pp)

basic_sight = {
    "a","an","the","and","or","but","in","on","at","to","of","for","with","by","from","as","up","down","out","off","over","into",
    "i","you","he","she","it","we","they","me","him","her","us","them","my","your","his","its","our","their",
    "is","am","are","was","were","be","been","being","have","has","had","do","does","did","will","would","can","could","may","might","must",
    "this","that","these","those","here","there","where","when","what","who","why","how","all","some","no","not","yes","if","so","too","very",
    "one","two","three","four","five","six","seven","eight","nine","ten","big","small","good","bad","new","old","long","little","red","blue","green","yellow","white","black",
    "go","come","see","look","make","get","give","take","say","says","said","ask","asks","tell","know","like","want","play","run","walk","sit","stand","eat","day","night","time","home","man","boy","girl","mom","dad","sun","sky","way","back","now","then","just","only","more","much","many","about","after","before","again","away","around","because","than","well","still","even",
    "don't","doesn't","didn't","can't","won't","it's","i'm","i'll","i've","he's","she's","we're","they're","that's","what's","there's"
}

# Exclude proper character names from vocab stats (we can note them separately)
proper_names = {
    "roberto","david","enrique","mary","socorro","carter","pancho","dominga","manuela","mercedes","beatrice","antonio","anastácio",
    "markland","green","mesny","alvarez","ruiz","gonzález","ramírez","tiburcio","miguel","california","oklahoma","bakersfield","mexico","méxico","pacific","theresa","mrs","mr"
}

non_basic = [w for w in words if w not in basic_sight and w not in proper_names and not w.endswith("'s") and len(w) > 1]
spanish_accented = [w for w in non_basic if re.search(r"[áéíóúñü]", w)]

print("Total word tokens:", sum(words.values()))
print("Unique word forms:", len(words))
print("Lexile 150+ candidate forms (excl. ultra-basic sight & proper names):", len(non_basic))
print("Accented Spanish tokens:", len(spanish_accented))
print("Avg Lexile 150+ words per page:", round(sum(len([w for w in non_basic if p["printed_page"] in word_pages[w]]) for p in book["pages"]) / len(book["pages"]), 1))
print("Sample Page 1 words:", sorted([w for w in non_basic if 1 in word_pages[w]]))
print("Sample Page 3 words:", sorted([w for w in non_basic if 3 in word_pages[w]]))
