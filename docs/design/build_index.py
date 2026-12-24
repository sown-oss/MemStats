"""Builds an index.html for each set of design boards, so they can be viewed without the design canvas.

Each index shows every board in canvas order as a small live preview (the
board's own HTML in an iframe, loaded when scrolled into view). Click a
preview to open the board at full size. Titles and sizes come from the
set's canvas.json. Fonts load from Google Fonts, so previews need a network
for the right fonts (the layout and colors show without one).

A set with no "sections" takes them from its canvas.json, and one with "dark"
gets a light and dark switch: its boards are dark when their address ends in
#dark.

Run from the repo root after adding or renaming a board (no extra packages):
    python3 docs/design/build_index.py
"""

import html
import json
from pathlib import Path

HERE = Path(__file__).parent
THUMB = 195  # preview width in px
WIDE_THUMB = 410  # for a window

DARK_SWITCH = """<label><input type="checkbox" id="dark"> Dark</label>
<script>
document.getElementById('dark').onchange=e=>{
  const hash=e.target.checked?'#dark':'';
  document.documentElement.classList.toggle('dark',!!hash);
  for(const card of document.querySelectorAll('.card')){
    const src=card.getAttribute('href').split('#')[0]+hash;
    // A new frame, as a new src would add a step to the browser history.
    const old=card.querySelector('iframe'),frame=old.cloneNode();
    card.href=src;frame.src=src;old.replaceWith(frame);
  }
};
</script>
"""

SETS = [
    {
        "dir": "app", "boards": "boards", "title": "MemStats screens",
        "note": "Every screen and state of the app, with sample data.",
        "colors": ("#F3F4F6", "#1C1F24", "#565C66", "#E1E5EB"),
        "dark": True,
    },
    {
        "dir": "v1.4.0", "boards": "boards", "title": "MemStats 1.4.0 mockups",
        "note": "Options drawn on 2026-12-24, before the code. Dark only.",
        "colors": ("#F3F4F6", "#1C1F24", "#565C66", "#E1E5EB"),
        "sections": [
            ("Top Users with a list", lambda t, f: f.startswith(("Main", "Users"))),
            ("RAM details and the app hint", lambda t, f: f.startswith(("Memory", "AppHint"))),
            ("Menu bar", lambda t, f: True),
        ],
    },
]


def boards(folder):
    canvas = json.loads((folder / "canvas.json").read_text())
    for name in canvas["order"]:
        if (folder / name).exists():
            yield name, canvas["boards"][name]


def card(prefix, name, board):
    width = THUMB if board["w"] < 600 else WIDE_THUMB
    scale = width / board["w"]
    height = round(board["h"] * scale)
    src = html.escape(f"{prefix}/{name}")
    return (
        f'<a class=card style="width:{width}px" href="{src}"><span class=frame style="height:{height}px">'
        f'<iframe src="{src}" width="{board["w"]}" height="{board["h"]}" '
        f'style="transform:scale({scale:.4f})" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>'
        f"</span>{html.escape(board['title'])}</a>"
    )


def canvas_sections(folder):
    canvas = json.loads((folder / "canvas.json").read_text())
    return [
        (section["title"], lambda t, f, names=frozenset(section["boards"]): f in names)
        for section in canvas["sections"]
    ]


def build(spec):
    root = HERE / spec["dir"]
    sections = spec.get("sections") or canvas_sections(root / spec["boards"])
    groups = {title: [] for title, _ in sections}
    for name, board in boards(root / spec["boards"]):
        for title, match in sections:
            if match(board["title"], name):
                groups[title].append(card(spec["boards"], name, board))
                break
    body = "".join(
        (f"<h2>{html.escape(title)}</h2>" if title else "") + f"<div class=grid>{''.join(cards)}</div>"
        for title, cards in groups.items() if cards
    )
    page, ink, muted, line = spec["colors"]
    (root / "index.html").write_text(f"""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>{html.escape(spec['title'])}</title>
<style>
body{{margin:0;padding:24px;background:{page};color:{ink};font:15px/1.4 system-ui,sans-serif}}
h1{{margin:0 0 4px}}h2{{margin:32px 0 12px}}p{{color:{muted};margin:0 0 16px}}p a{{color:inherit}}
.grid{{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start}}
.card{{color:inherit;text-decoration:none;font-size:13px}}
.frame{{display:block;overflow:hidden;border:1px solid {line};border-radius:12px;margin-bottom:6px;background:#fff}}
.dark{{color-scheme:dark}}.dark body{{background:#16181c;color:#eceef1}}.dark p{{color:#a3a9b3}}
iframe{{border:0;transform-origin:0 0;pointer-events:none;display:block}}
</style>
<h1>{html.escape(spec['title'])}</h1>
<p>{spec['note']} Click a board for full size. Rebuild: <code>python3 docs/design/build_index.py</code>.</p>
{DARK_SWITCH if spec.get("dark") else ""}{body}
</html>
""")
    print("wrote", root / "index.html")


if __name__ == "__main__":
    for spec in SETS:
        build(spec)
