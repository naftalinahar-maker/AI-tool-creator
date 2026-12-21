"""Builds the translated copies of the site from the Hebrew pages.

    python3 tools/i18n/build.py            # writes docs/<lang>/index.html and docs/<lang>/order.html
    python3 tools/i18n/build.py --extract  # refreshes tools/i18n/strings.json (Hebrew source strings)

How it works: every Hebrew text (text, alt, title, aria-label, placeholder, meta content, data-*)
in docs/index.html and docs/order.html gets a number in strings.json. Each language file
tools/i18n/<lang>.json maps those numbers to the translation. Change Hebrew text -> run --extract,
translate the new numbers, run the build. Hebrew left without a translation is reported.
The parts of the home page that are Hebrew-only games/quiz/gift card are left out of the copies.
"""
import json, os, re, subprocess, sys
from bs4 import BeautifulSoup, NavigableString, Comment, Doctype

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DOCS = os.path.join(ROOT, "docs")
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = "https://naftalinahar-maker.github.io/AI-tool-creator/"
HEB = re.compile(r"[\u0590-\u05FF]")
PAGES = ["index.html", "order.html", "legal.html"]
# code, name in its own language, og:locale, html lang
LANGS = [
    ("en", "English", "en_US"), ("fr", "Français", "fr_FR"), ("es", "Español", "es_ES"),
    ("de", "Deutsch", "de_DE"), ("it", "Italiano", "it_IT"), ("pt", "Português", "pt_BR"),
]
ATTRS = ["alt", "title", "aria-label", "placeholder", "data-req", "data-package", "data-plan", "data-prefix"]
# Hebrew-only interactive parts that are not copied (games, quiz, gift card, idea machine, promo, reviews)
DROP = [".lang-select", "#reviews", "script[type='application/ld+json']", "script[src*='reviews.js']", ".lang-switch",
        "a[href='thumb.html']", "a[href='tips.html']", ".process__tip"]
# Page scripts with Hebrew texts: each language gets its own translated copy in assets/js/i18n/<lang>/.
# Their texts are numbered in tools/i18n/jsstrings.json (ids x1, x2, ...); site-config.js texts (ideas,
# rotating words, availability line) are swapped in at run time by the translated fx.js.
# talk.js (the chat with the pet dragon) understands only Hebrew, so its button is left out of the copies.
JS_FILES = ["fx.js", "game.js", "matkot.js", "memory.js", "sevivon.js", "more.js"]
CONFIG_JS = "site-config.js"
# Kept in Hebrew: Hebrew-calendar month names and letters (the birthday date is worked out with them),
# and the texts of messages that go to Nachman.
KEEP_HEBREW = re.compile(r"^(תשרי|חשוון|חשון|כסלו|טבת|שבט|אדר|אדר א|אדר ב|ניסן|אייר|סיוון|סיון|תמוז|אב|אלול|[א-ת]|ט״ו|ט״ז|״|׳| ב|כרטיס מתנה)$"
                         r"|הנחת יום הולדת של נחמן|הזמנת כרטיס מתנה|\nלמי: |\nממי: |\nמה: |\nהקדשה: |\nמייל של המזמין: ")
# Shown on every translated page (the owner asked to say the translation was made with AI)
AI_NOTE = {
    "en": "🤖 This page was translated from Hebrew with artificial intelligence (AI).",
    "fr": "🤖 Cette page a été traduite de l'hébreu avec l'intelligence artificielle (IA).",
    "es": "🤖 Esta página se tradujo del hebreo con inteligencia artificial (IA).",
    "de": "🤖 Diese Seite wurde mit künstlicher Intelligenz (KI) aus dem Hebräischen übersetzt.",
    "it": "🤖 Questa pagina è stata tradotta dall'ebraico con l'intelligenza artificiale (IA).",
    "pt": "🤖 Esta página foi traduzida do hebraico com inteligência artificial (IA).",
}
KEEP_LOCAL = {"order.html", "./", "index.html", "legal.html"}


def load(name):
    with open(os.path.join(DOCS, name), encoding="utf-8") as f:
        return BeautifulSoup(f.read(), "html.parser")


def strip_parts(soup):
    for sel in DROP:
        for el in soup.select(sel):
            li = el.parent if el.name == "a" and el.parent and el.parent.name == "li" else el
            li.decompose()


def texts(soup):
    """Yield (getter, setter) for every Hebrew string in the page."""
    for node in soup.find_all(string=True):
        if isinstance(node, (Comment, Doctype)) or node.parent.name in ("script", "style"):
            continue
        if HEB.search(node):
            yield node
    for el in soup.find_all(True):
        for a in ATTRS:
            v = el.get(a)
            if isinstance(v, str) and HEB.search(v):
                yield (el, a)
        if el.name == "meta" and HEB.search(el.get("content", "")):
            yield (el, "content")


def get(item):
    return str(item) if isinstance(item, NavigableString) else item[0][item[1]]


def put(item, val):
    if isinstance(item, NavigableString):
        item.replace_with(val)
    else:
        item[0][item[1]] = val


def split_ws(s):
    m = re.match(r"^(\s*)(.*?)(\s*)$", s, re.S)
    return m.group(1), m.group(2), m.group(3)


def extract():
    path = os.path.join(HERE, "strings.json")
    old = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
    have = {v: k for k, v in old.items()}
    nxt = max([int(k) for k in old if k.isdigit()] + [0]) + 1
    for p in PAGES:
        soup = load(p); strip_parts(soup)
        for it in texts(soup):
            core = split_ws(get(it))[1]
            if core and core not in have:
                old[str(nxt)] = core; have[core] = str(nxt); nxt += 1
    json.dump(old, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("strings:", len(old))

# ids the page scripts need besides the j* strings (texts that JS swaps back in)
JS_ALSO = ["12", "157", "187", "248"]


def relink(soup, lang):
    for el in soup.find_all(True):
        for a in ("href", "src", "data-src", "poster", "data-np-game", "data-np-memory"):
            v = el.get(a)
            if not isinstance(v, str) or not v or re.match(r"^(https?:|mailto:|tel:|#|data:|/|\.\./)", v):
                continue
            if v.split("#")[0].split("?")[0] in KEEP_LOCAL:
                continue
            m = re.match(r"assets/js/([a-z-]+\.js)(.*)$", v)
            if m and m.group(1) in JS_FILES:
                el[a] = "../assets/js/i18n/%s/%s%s" % (lang, m.group(1), m.group(2)); continue
            el[a] = "../" + v


def switcher(soup, lang, page):
    """Language menu in the header and in the footer."""
    here = "" if page == "index.html" else page
    opts = [("he", "עברית", "../" + here)] + [(c, n, ("../" + c + "/" + here) if c != lang else ("./" + here if here else "./")) for c, n, _ in LANGS]
    html = '<div class="lang-switch" role="navigation" aria-label="Language">🌐 ' + " ".join(
        '<a href="%s" hreflang="%s" lang="%s"%s>%s</a>' % (u, c, c, ' aria-current="true"' if c == lang else "", n) for c, n, u in opts) + "</div>"
    foot = soup.select_one(".site-footer__bottom")
    if foot:
        foot.insert(0, BeautifulSoup('<p class="ai-note">%s</p>' % AI_NOTE[lang], "html.parser"))
        foot.insert(0, BeautifulSoup(html, "html.parser"))
    sel = '<select class="lang-select" aria-label="Language" onchange="location.href=this.value">' + "".join(
        '<option value="%s"%s>%s</option>' % (u, " selected" if c == lang else "", n) for c, n, u in opts) + "</select>"
    cta = soup.select_one(".nav__cta")
    if cta: cta.insert_before(BeautifulSoup(sel, "html.parser"))


def head(soup, lang, locale, page, tr):
    html = soup.find("html"); html["lang"] = lang; html["dir"] = "ltr"
    url = SITE + lang + "/" + ("" if page == "index.html" else page)
    for sel, attr in (("link[rel=canonical]", "href"), ("meta[property='og:url']", "content")):
        el = soup.select_one(sel)
        if el: el[attr] = url
    loc = soup.select_one("meta[property='og:locale']")
    if loc: loc["content"] = locale
    alt_links(soup, page)
    # the JS dictionary for this language, loaded before the page scripts
    first = soup.select_one("script[src*='main.js']") or soup.find("body").find("script")
    tag = soup.new_tag("script", src="../assets/js/i18n/%s.js" % lang)
    if first: first.insert_before(tag)


def alt_links(soup, page):
    hd = soup.find("head")
    for old in hd.select("link[rel=alternate][hreflang]"): old.decompose()
    tail = "" if page == "index.html" else page
    for c in ["he"] + [l[0] for l in LANGS]:
        hd.append(soup.new_tag("link", rel="alternate", hreflang=c, href=SITE + ("" if c == "he" else c + "/") + tail))
    hd.append(soup.new_tag("link", rel="alternate", hreflang="x-default", href=SITE + tail))



def js_literals(path):
    out = subprocess.run(["node", os.path.join(HERE, "jsstrings.cjs"), path], capture_output=True, text=True,
                         env=dict(os.environ, NODE_PATH=os.environ.get("NODE_PATH", "") + os.pathsep + "/tmp/acorn/node_modules"))
    if out.returncode:
        sys.exit("jsstrings.cjs failed (npm i acorn?): " + out.stderr[-400:])
    return json.loads(out.stdout)


def extract_js():
    path = os.path.join(HERE, "jsstrings.json")
    old = json.load(open(path, encoding="utf-8")) if os.path.exists(path) else {}
    have = {v: k for k, v in old.items()}
    nxt = max([int(k[1:]) for k in old] + [0]) + 1
    for f in JS_FILES + [CONFIG_JS]:
        for lit in js_literals(os.path.join(DOCS, "assets", "js", f)):
            v = lit["value"]
            if v not in have and not KEEP_HEBREW.search(v):
                old["x%d" % nxt] = v; have[v] = "x%d" % nxt; nxt += 1
    json.dump(old, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("script strings:", len(old))


def build_js(code, tr):
    """Translated copies of the page scripts; returns how many texts had no translation."""
    ids = {v: k for k, v in json.load(open(os.path.join(HERE, "jsstrings.json"), encoding="utf-8")).items()}
    outdir = os.path.join(DOCS, "assets", "js", "i18n", code)
    os.makedirs(outdir, exist_ok=True)
    miss = set()
    for f in JS_FILES:
        src_path = os.path.join(DOCS, "assets", "js", f)
        src = open(src_path, encoding="utf-8").read()
        lits = sorted(js_literals(src_path), key=lambda l: -l["start"])
        for l in lits:
            k = ids.get(l["value"])
            if k and tr.get(k):
                src = src[:l["start"]] + json.dumps(tr[k], ensure_ascii=False) + src[l["end"]:]
            elif not KEEP_HEBREW.search(l["value"]):
                miss.add(l["value"])
        if f == "talk.js":  # the copy lives two folders deeper; keep finding vendor/web-llm.js
            src = src.replace(".replace(/talk\\.js.*$/, '')", ".replace(/i18n\\/[a-z]+\\/talk\\.js.*$/, '')")
        if f == "fx.js":
            conf = {}
            for l in js_literals(os.path.join(DOCS, "assets", "js", CONFIG_JS)):
                k = ids.get(l["value"])
                if k and tr.get(k): conf[l["value"]] = tr[k]
            src = ("/* %s copy of fx.js, made by tools/i18n/build.py – do not edit by hand. */\n"
                   "(function (c, D) { if (!c) return; var t = function (x) { return typeof x === 'string' && D[x] ? D[x] : x; };\n"
                   "\tfor (var k in c) { if (Array.isArray(c[k])) c[k] = c[k].map(t); else c[k] = t(c[k]); } })(window.NP_CONFIG, %s);\n"
                   % (code, json.dumps(conf, ensure_ascii=False))) + src
        open(os.path.join(outdir, f), "w", encoding="utf-8").write(src)
    if miss:
        print("%s scripts: %d untranslated, e.g." % (code, len(miss)), *list(miss)[:4], sep="\n  ")
    return len(miss)


def build():
    strings = json.load(open(os.path.join(HERE, "strings.json"), encoding="utf-8"))
    ids = {v: k for k, v in strings.items()}
    missing_total = 0
    for code, name, locale in LANGS:
        tr = json.load(open(os.path.join(HERE, code + ".json"), encoding="utf-8"))
        os.makedirs(os.path.join(DOCS, code), exist_ok=True)
        missing_total += build_js(code, tr)
        js = {strings[k]: v for k, v in tr.items() if k in strings and (k.startswith("j") or k in JS_ALSO) and v}
        lost = [k for k in strings if k.startswith("j") and not tr.get(k)]
        if lost:
            missing_total += len(lost); print("%s: script strings untranslated: %s" % (code, ", ".join(lost)))
        os.makedirs(os.path.join(DOCS, "assets", "js", "i18n"), exist_ok=True)
        with open(os.path.join(DOCS, "assets", "js", "i18n", code + ".js"), "w", encoding="utf-8") as f:
            f.write("/* %s – texts for the page scripts. Made by tools/i18n/build.py, do not edit by hand. */\nwindow.NP_I18N = %s;\n"
                    % (name, json.dumps(js, ensure_ascii=False, indent=0)))
        for page in PAGES:
            soup = load(page); strip_parts(soup)
            miss = set()
            for it in list(texts(soup)):
                a, core, b = split_ws(get(it))
                k = ids.get(core)
                if k and tr.get(k):
                    put(it, a + tr[k] + b)
                else:
                    miss.add(core)
            relink(soup, code)
            head(soup, code, locale, page, tr)
            switcher(soup, code, page)
            out = str(soup)
            if not out.lstrip().lower().startswith("<!doctype"):
                out = "<!doctype html>\n" + out
            with open(os.path.join(DOCS, code, page), "w", encoding="utf-8") as f:
                f.write(out)
            if miss:
                missing_total += len(miss)
                print("%s/%s: %d untranslated:" % (code, page, len(miss)), *list(miss)[:5], sep="\n  ")
    # Hebrew pages: language links + hreflang
    for page in PAGES:
        p = os.path.join(DOCS, page)
        s = open(p, encoding="utf-8").read()
        s = re.sub(r'\n*\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+">', "", s)
        tail = "" if page == "index.html" else page
        links = "".join('\n\t<link rel="alternate" hreflang="%s" href="%s">' % (c, SITE + ("" if c in ("he", "x-default") else c + "/") + tail)
                        for c in ["he"] + [l[0] for l in LANGS] + ["x-default"])
        s = s.replace("</head>", links + "\n</head>", 1)
        sw = '<div class="lang-switch" role="navigation" aria-label="שפה">🌐 <a href="./%s" hreflang="he" lang="he" aria-current="true">עברית</a> %s</div>' % (
            tail, " ".join('<a href="%s/%s" hreflang="%s" lang="%s">%s</a>' % (c, tail, c, c, n) for c, n, _ in LANGS))
        s = re.sub(r'<div class="lang-switch".*?</div>\n?\t*', "", s)
        sel = '<select class="lang-select" aria-label="שפה" onchange="location.href=this.value"><option value="./%s" selected>עברית</option>%s</select>' % (
            tail, "".join('<option value="%s/%s">%s</option>' % (c, tail, n) for c, n, _ in LANGS))
        s = re.sub(r'<select class="lang-select".*?</select>\n?\t*', "", s)
        s = s.replace('<a class="btn btn--fire btn--sm nav__cta"', sel + '\n\t\t\t<a class="btn btn--fire btn--sm nav__cta"', 1)
        s = s.replace('<div class="container site-footer__bottom">', '<div class="container site-footer__bottom">\n\t\t' + sw, 1)
        open(p, "w", encoding="utf-8").write(s)
    print("done; untranslated strings:", missing_total)
    return missing_total


if __name__ == "__main__":
    if "--extract" in sys.argv:
        extract(); extract_js()
    else:
        sys.exit(1 if build() else 0)
