"""Writes design boards: one self-contained HTML file per screen.

A set has a script that makes a Kit, adds its screens and calls save(). Icons
are SVG outlines kept in the set's icons.json. To add some from an icon font
(needs `pip install fonttools`):
    python3 docs/design/kit.py <set>/gen/icons.json <font.ttf> <name>=<hex code> ...

Every board is light, and dark when its address ends in #dark.
"""

import html
import json
import sys
from pathlib import Path

PHONE = (390, 844)
GAP = 60


class Kit:
    def __init__(self, folder, css, fonts="", lang="en"):
        self.folder = Path(folder)
        self.css = css.strip()
        self.fonts = fonts
        self.lang = lang
        self.sections = []
        icons = self.folder / "gen" / "icons.json"
        self.icons = json.loads(icons.read_text()) if icons.exists() else {}

    def icon(self, name, size=24, color="currentColor", style=""):
        box, path = self.icons[name]
        return (
            f'<svg aria-hidden="true" width="{size}" height="{size}" viewBox="{box}" fill="{color}" '
            f'style="flex:none;{style}"><path d="{path}"/></svg>'
        )

    def section(self, title):
        self.sections.append((title, []))

    def board(self, name, title, body, size=PHONE):
        """Adds <name>.dc.html. `body` fills a fixed box of `size`."""
        self.sections[-1][1].append((f"{name}.dc.html", title, body, size, self.lang))

    def save(self):
        out = self.folder / "boards"
        out.mkdir(parents=True, exist_ok=True)
        canvas = {"title": self.folder.name, "order": [], "boards": {}, "sections": []}
        y = 0
        for section, boards in self.sections:
            canvas["sections"].append({"title": section, "boards": [b[0] for b in boards]})
            x = 0
            for name, title, body, (w, h), lang in boards:
                (out / name).write_text(self._page(title, body, w, h, lang))
                canvas["order"].append(name)
                canvas["boards"][name] = {"x": x, "y": y, "w": w, "h": h, "title": title}
                x += w + GAP
            y += max(b[3][1] for b in boards) + 2 * GAP
        for old in out.glob("*.dc.html"):
            if old.name not in canvas["boards"]:
                old.unlink()
        (out / "canvas.json").write_text(json.dumps(canvas, ensure_ascii=False, indent=1) + "\n")
        print(len(canvas["order"]), "boards in", out)

    def _page(self, title, body, w, h, lang):
        fonts = f'<link href="{html.escape(self.fonts)}" rel="stylesheet">\n' if self.fonts else ""
        return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<title>{html.escape(title)}</title>
<script src="./support.js"></script>
<script>
function theme(){{document.documentElement.classList.toggle('dark',location.hash==='#dark')}}
theme();addEventListener('hashchange',theme);
</script>
</head>
<body>
<x-dc>
<helmet>
{fonts}<style>
{self.css}
</style>
</helmet>
<div class="screen" style="width:{w}px;height:{h}px">
{body.strip()}
</div>
</x-dc>
</body>
</html>
"""


def add_icons(target, font_path, wanted):
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.ttLib import TTFont

    target = Path(target)
    icons = json.loads(target.read_text()) if target.exists() else {}
    font = TTFont(font_path)
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    up, down = font["hhea"].ascent, font["hhea"].descent
    for item in wanted:
        name, code = item.split("=")
        glyph = glyphs[cmap[int(code, 16)]]
        pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
        glyph.draw(TransformPen(pen, (1, 0, 0, -1, 0, up)))
        icons[name] = [f"0 0 {glyph.width} {up - down}", pen.getCommands()]
    target.write_text(json.dumps(icons, indent=1, sort_keys=True) + "\n")


if __name__ == "__main__":
    add_icons(sys.argv[1], sys.argv[2], sys.argv[3:])
