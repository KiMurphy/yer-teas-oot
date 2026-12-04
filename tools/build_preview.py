"""Build the preview copy of the game from game/ into preview/.

The preview is the same game with a small orange "Preview" badge and its own page title, so it is always
obvious which link you are on. Changes are tried there first and only copied to the main game once approved.

Usage: python3 tools/build_preview.py
"""
import pathlib, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME, PREVIEW = ROOT / "game", ROOT / "preview"

BADGE = """<div id="previewBadge" aria-hidden="true">Preview</div>
<style>#previewBadge{position:fixed;left:8px;bottom:8px;z-index:50;font:700 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:#b8452c;padding:6px 8px;border-radius:6px;opacity:.85;pointer-events:none}</style>
"""

PREVIEW.mkdir(exist_ok=True)
for f in GAME.glob("*.js"):
    shutil.copy(f, PREVIEW / f.name)
page = (GAME / "index.html").read_text()
page = page.replace("<title>Yer Tea's Oot</title>", "<title>Yer Tea's Oot (Preview)</title>", 1)
end = page.rfind("</body>")
page = page[:end] + BADGE + page[end:] if end != -1 else page + BADGE
(PREVIEW / "index.html").write_text(page)
print("preview built from game/")
