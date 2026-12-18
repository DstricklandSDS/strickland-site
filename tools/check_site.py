"""Check the site: every local link and asset resolves, every #fragment exists,
and nothing is loaded from another host.

    python3 tools/check_site.py
"""
import pathlib, re, sys
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
ALLOWED_EXTERNAL_LINKS = ("https://dstricklandsds.github.io/tallybin-site/", "https://docs.github.com/")
OG_PREFIX = "https://stricklanddigitalstudios.com/"

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.refs, self.ids = [], set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a: self.ids.add(a["id"])
        for key in ("href", "src", "poster"):
            if a.get(key): self.refs.append((tag, key, a[key], a))
        if tag == "meta" and a.get("property", "").startswith("og:") and a.get("content", "").startswith("http"):
            self.refs.append((tag, "content", a["content"], a))

pages = {p.name: p for p in ROOT.glob("*.html")}
parsed = {}
for name, path in pages.items():
    pp = Page(); pp.feed(path.read_text()); parsed[name] = pp
css_urls = re.findall(r'url\("?([^")]+)"?\)', (ROOT / "style.css").read_text())

errors = []
for name, pp in parsed.items():
    for tag, key, ref, attrs in pp.refs:
        u = urlsplit(ref)
        if u.scheme in ("http", "https"):
            if (tag == "meta" or attrs.get("rel") == "canonical") and ref.startswith(OG_PREFIX):
                local = ROOT / ref[len(OG_PREFIX):]
                if ref[len(OG_PREFIX):] and not local.exists(): errors.append(f"{name}: og target missing {ref}")
                continue
            if tag == "a" and ref.startswith(ALLOWED_EXTERNAL_LINKS): continue
            errors.append(f"{name}: external {tag}[{key}] {ref}")
            continue
        if u.scheme in ("mailto", "data"): continue
        if name == "404.html":
            # GitHub shows this page at any address, so its links start at the root.
            if not ref.startswith("/") and not ref.startswith("#"): errors.append(f"{name}: link must start with / {ref}")
            if ref.startswith("/"):
                ref = ref[1:] if ref[1:] and not ref.startswith("/#") else "index.html" + ref[1:]
                u = urlsplit(ref)
        elif ref.startswith("/"): errors.append(f"{name}: root-relative link {ref}")
        target = name if not u.path else u.path
        if u.path and not (ROOT / u.path).exists():
            errors.append(f"{name}: broken {tag}[{key}] {ref}")
            continue
        if u.fragment and target.endswith(".html"):
            if u.fragment not in parsed.get(target, Page()).ids:
                errors.append(f"{name}: missing anchor {ref}")
for ref in css_urls:
    if ref.startswith("data:"): continue
    if ref.startswith("http") or not (ROOT / ref).exists(): errors.append(f"style.css: bad url {ref}")

listed = set(re.findall(r"<loc>" + re.escape(OG_PREFIX) + r"(.*?)</loc>", (ROOT / "sitemap.xml").read_text()))
expected = {"" if n == "index.html" else n for n in pages if n != "404.html"}
if listed != expected: errors.append(f"sitemap.xml lists {sorted(listed)}, expected {sorted(expected)}")
if not (ROOT / ".nojekyll").exists(): errors.append(".nojekyll missing")

print(f"Checked {len(pages)} pages.")
if errors:
    print("\nERRORS:"); [print("  ", e) for e in errors]; sys.exit(1)
print("\nAll links, anchors and assets OK. Nothing loads from another host.")
