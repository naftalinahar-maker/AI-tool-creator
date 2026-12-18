"""Builds the translated copies of the site from the Hebrew pages.

    python3 tools/i18n/build.py            # writes docs/<lang>/index.html and docs/<lang>/order.html
    python3 tools/i18n/build.py --extract  # refreshes tools/i18n/strings.json (Hebrew source strings)

How it works: every Hebrew text (text, alt, title, aria-label, placeholder, meta content, data-*)
in docs/index.html and docs/order.html gets a number in strings.json. Each language file
tools/i18n/<lang>.json maps those numbers to the translation. Change Hebrew text -> run --extract,
translate the new numbers, run the build. Hebrew left without a translation is reported.
The parts of the home page that are Hebrew-only games/quiz/gift card are left out of the copies.
"""
import json, os, re, sys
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
DROP = [".lang-select", "#reviews", "#quiz", "#gift", "#ideas > .container", "#promo", "#game", ".smartcalc",
        ".process__tip", "a[href$='#game']", "a[href='thumb.html']", "a[href='tips.html']",
        "script[type='application/ld+json']", "script[src*='fx.js']", "script[src*='pages-form.js']",
        ".hunt-info", ".lang-switch"]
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
        for a in ("href", "src", "data-src", "poster", "data-np-game"):
            v = el.get(a)
            if not isinstance(v, str) or not v or re.match(r"^(https?:|mailto:|tel:|#|data:|/|\.\./)", v):
                continue
            if v.split("#")[0].split("?")[0] in KEEP_LOCAL:
                continue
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


def build():
    strings = json.load(open(os.path.join(HERE, "strings.json"), encoding="utf-8"))
    ids = {v: k for k, v in strings.items()}
    missing_total = 0
    for code, name, locale in LANGS:
        tr = json.load(open(os.path.join(HERE, code + ".json"), encoding="utf-8"))
        os.makedirs(os.path.join(DOCS, code), exist_ok=True)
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
        extract()
    else:
        sys.exit(1 if build() else 0)
