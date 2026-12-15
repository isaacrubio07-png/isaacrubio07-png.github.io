#!/usr/bin/env python3
"""Privacy audit of the publishable source and of the compiled site.

Usage:  npm run privacy        (python3 -I scripts/privacy_audit.py)

It extends 07_QA/tools/check_public_content.py of the documentation project (FASE 01) to the code project:

1. Private blocklist. The regular expressions live in the documentation project
   (in the private documentation project, see DOCS below) and are never copied here, so the
   terms themselves never enter this repository. Every text file of src/, public/, scripts/, tests/, the root
   configuration and dist/ is checked. Matched text is reported by category and file, not quoted.
2. Local paths and private locations (home directory, project folders, photo library, private references).
3. Image, video and PDF metadata: no EXIF, GPS, XMP, camera or device strings.
4. Build hygiene: no source maps, no unexpected external hosts, no files outside the expected types.
5. Indexing: every page asks not to be indexed while PUBLIC_INDEXING is not "true".

A clean run is necessary, not sufficient: it does not prove that nothing confidential is present.
The audit is complemented by reading the pages (see the phase reports).
"""
import json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = Path(os.path.expanduser("~/Documents/H_ISAAC_RUBIO_WEBSITE"))
BLOCKLIST = DOCS / "07_QA/private/forbidden_patterns.tsv"
HOME = os.path.expanduser("~")
USER = Path(HOME).name

TEXT = {".astro", ".ts", ".mjs", ".js", ".css", ".md", ".json", ".html", ".xml", ".txt", ".svg", ".py", ".swift",
        ".sh", ".yaml", ".yml", ".webmanifest"}
MEDIA = {".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"}
SCAN = ["src", "public", "scripts", "tests", "dist", "astro.config.mjs", "package.json", "tsconfig.json",
        "README.md", ".gitignore", ".env.example"]

# Mentions that are public on purpose, by blocklist category: allowed only in these files.
ALLOW = {
    # TDP-43 as general ALS biology (publication context and research interests).
    "tdp43": ["src/content/publications/", "src/content/research/", "src/data/site.ts", "dist/publications/",
              "dist/research/"],
    # "I am not an architect" (residential visualization disclaimer).
    "titulo": ["src/data/engineering.ts", "dist/engineering/residential-visualization/", "src/data/site.ts"],
    # V3.1: the Jinich Laboratory only as a host laboratory of Science Beyond Frontiers and as a talk venue.
    "jinich": ["src/data/site.ts", "dist/leadership/", "dist/publications/", "dist/cv/"],
    # V3.1: the clinic's patients, in general terms only (Health Frontiers in Tijuana and DIAGMOL).
    "paciente": ["src/data/site.ts", "src/pages/index.astro", "src/pages/about.astro", "src/pages/cv.astro",
                 "src/pages/leadership.astro", "dist/index.html", "dist/about/", "dist/cv/", "dist/leadership/"],
}
# Development files that describe what the audit or the asset pipeline excludes; they are not published.
DEV_ONLY = ("scripts/", "tests/")

# Hosts that the site may link to.
HOSTS = {"doi.org", "pubmed.ncbi.nlm.nih.gov", "pmc.ncbi.nlm.nih.gov", "www.linkedin.com", "briga-studio.vercel.app",
         "geascrubs.com",
         "creativecommons.org", "schema.org", "www.sitemaps.org", "www.w3.org",
         # The future GitHub Pages address (canonical, Open Graph, sitemap). Not public until launch is authorized.
         "isaacrubio07-png.github.io"}

PRIVATE_PATHS = [
    (re.compile(re.escape(HOME)), "home directory path"),
    (re.compile(r"/Users/[A-Za-z0-9._-]+/"), "absolute macOS user path"),
    (re.compile(rf"\b{re.escape(USER)}\b"), "local user name"),
    # Further private locations are listed in the private blocklist (category "location").
    (re.compile(r"01_PRIVATE_REFERENCES|forbidden_patterns|PHOTO_LIBRARY|Isaac_Content|\.playwright-mcp", re.I),
     "private location"),
]
META_MARKERS = [b"Exif\x00", b"eXIf", b"GPSLatitude", b"GPSInfo", b"<x:xmpmeta", b"http://ns.adobe.com/xap", b"iPhone",
                b"Apple iPhone", b"Canon", b"NIKON", b"SONY", b"ILCE", b"Photoshop 3.0", b"DateTimeOriginal"]

failures, notes = [], []


def rel(path: Path) -> str:
    return str(path.relative_to(ROOT))


def files():
    for entry in SCAN:
        path = ROOT / entry
        if path.is_file():
            yield path
        elif path.is_dir():
            yield from (p for p in sorted(path.rglob("*")) if p.is_file() and ".cache" not in p.parts)


rules = []
if BLOCKLIST.exists():
    for line in BLOCKLIST.read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        cat, rx = (line.split("\t") + [""])[:2]
        rules.append((cat, re.compile(rx, re.I)))
else:
    failures.append(f"private blocklist not found at {BLOCKLIST}: the audit cannot run completely")

counts = {"text": 0, "media": 0, "other": 0}
for path in files():
    name = rel(path)
    suffix = path.suffix.lower()
    if name.startswith("dist/") and suffix == ".map":
        failures.append(f"{name}: source map in the build")
    if suffix in TEXT:
        counts["text"] += 1
        body = path.read_text(encoding="utf-8", errors="replace")
        for cat, rx in rules:
            hits = len(rx.findall(body))
            if not hits:
                continue
            if any(name.startswith(prefix) for prefix in ALLOW.get(cat, [])):
                notes.append(f"{name}: {hits} allowed mention(s) [{cat}]")
            elif name.startswith(DEV_ONLY) and cat in ALLOW:
                notes.append(f"{name}: {hits} mention(s) in a development file [{cat}]")
            else:
                failures.append(f"{name}: {hits} match(es) of blocklist category [{cat}]")
        is_dev_tool = name.startswith(("scripts/", "tests/"))
        for rx, label in PRIVATE_PATHS:
            if rx.search(body) and not (is_dev_tool and label == "private location"):
                failures.append(f"{name}: {label}")
        if name.startswith("dist/") and suffix in (".html", ".xml", ".txt"):
            for host in set(re.findall(r"https?://([a-z0-9.-]+)", body, re.I)):
                if host.lower() not in HOSTS:
                    failures.append(f"{name}: link to unexpected host {host}")
    elif suffix in MEDIA:
        counts["media"] += 1
        data = path.read_bytes()
        found = [m.decode("latin1").strip("\x00") for m in META_MARKERS if m in data]
        if found:
            failures.append(f"{name}: image metadata markers {found}")
    elif suffix == ".mp4":
        counts["media"] += 1
        probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format_tags:stream_tags", "-of", "json",
                                str(path)], capture_output=True, text=True)
        tags = json.loads(probe.stdout or "{}")
        keys = set((tags.get("format", {}).get("tags") or {}).keys())
        for stream in tags.get("streams", []):
            keys |= set((stream.get("tags") or {}).keys())
        unexpected = keys - {"major_brand", "minor_version", "compatible_brands", "encoder", "handler_name",
                             "vendor_id", "language"}
        if unexpected:
            failures.append(f"{name}: video metadata {sorted(unexpected)}")
        audio = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
                                "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout.strip()
        if audio:
            failures.append(f"{name}: has an audio track")
    elif suffix == ".pdf":
        counts["media"] += 1
        data = path.read_bytes()
        for marker in (HOME.encode(), b"/Users/", USER.encode(), b"127.0.0.1", b"localhost", b"file://"):
            if marker in data:
                failures.append(f"{name}: PDF contains {marker.decode()}")
        for cat, rx in rules:
            if rx.search(data.decode("latin1")):
                failures.append(f"{name}: PDF matches blocklist category [{cat}]")
    else:
        counts["other"] += 1
        if not name.startswith("dist/_astro/") and suffix not in (".woff2", ".ico", ".mp4"):
            notes.append(f"{name}: file type {suffix or '(none)'} not inspected")

# Indexing switch: while PUBLIC_INDEXING is not "true", every page carries noindex and robots.txt disallows all.
dist = ROOT / "dist"
if dist.exists():
    indexing = os.environ.get("PUBLIC_INDEXING") == "true"
    pages = sorted(dist.rglob("*.html"))
    for page in pages:
        html = page.read_text(encoding="utf-8")
        # Pages carry "noindex, nofollow"; Astro's redirect pages carry "noindex".
        if not indexing and not re.search(r'name="robots" content="noindex(, nofollow)?"', html):
            failures.append(f"{rel(page)}: missing noindex while indexing is disabled")
    robots = (dist / "robots.txt").read_text() if (dist / "robots.txt").exists() else ""
    if not indexing and "Disallow: /" not in robots:
        failures.append("dist/robots.txt: does not disallow crawling while indexing is disabled")
    size = sum(p.stat().st_size for p in dist.rglob("*") if p.is_file())
    notes.append(f"dist: {len(pages)} HTML pages, {size / 1_048_576:.1f} MB in total")
else:
    failures.append("dist/ not found: run the build before the audit")

print(f"privacy audit: {counts['text']} text files, {counts['media']} media files, {counts['other']} other files")
for line in notes:
    print("  note: " + line)
for line in failures:
    print("  FAIL: " + line)
print(f"result: {len(failures)} failure(s)")
sys.exit(1 if failures else 0)
