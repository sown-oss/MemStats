"""Draws every MemStats screen as an HTML board, with sample data.

Run from the repo root (no extra packages):
    python3 docs/design/app/gen/boards.py && python3 docs/design/build_index.py

Sizes, colors and rules follow MemStats/MemStats/*.swift. The icons are simple
drawings, not the real app icons.
"""

import json
import math
import sys
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1]))
sys.dont_write_bytecode = True
from kit import Kit  # noqa: E402

CSS = """
:root{--win:#fff;--box:#f7f7f7;--btn:#ebebeb;--fbtn:#e4e4e4;--line:#e6e6e6;--fline:#ebebeb;--ink:rgba(0,0,0,.85);
--mid:rgba(0,0,0,.5);--dim:rgba(0,0,0,.26);--grid:rgba(0,0,0,.27);--empty:rgba(0,0,0,.08);--hover:rgba(0,0,0,.08);
--gray:#8e8e93;--green:#34c759;--orange:#ff8d28;--red:#ff383c;--teal:#00c3d0;--mint:#00c8b3;--brown:#ac7f5e;
--rest:#636366;--accent:#007aff;--mat:rgba(238,238,238,.8);--menu:rgba(246,246,246,.92);--edge:rgba(0,0,0,.16);
--off:#dcdcdc;--glass:rgba(255,255,255,.52);--wall:linear-gradient(160deg,#9cc3ee,#c9b6ea 55%,#f2b9b4)}
.dark{--win:#1e1e1e;--box:#252525;--btn:#303030;--fbtn:#363636;--line:#343434;--fline:#2f2f2f;--ink:rgba(255,255,255,.85);
--mid:rgba(255,255,255,.55);--dim:rgba(255,255,255,.25);--grid:rgba(255,255,255,.25);--empty:rgba(255,255,255,.08);
--hover:rgba(255,255,255,.08);--gray:#98989d;--green:#30d158;--orange:#ff9230;--red:#ff4245;--teal:#00d2e0;--mint:#00dac3;
--brown:#b78a66;--rest:#c6c6c9;--mat:rgba(44,44,44,.8);--menu:rgba(44,44,44,.92);--edge:rgba(255,255,255,.22);
--off:#424242;--glass:rgba(30,30,30,.52);--wall:linear-gradient(160deg,#1d3557,#3b2a5e 55%,#6b2f42);color-scheme:dark}
*{box-sizing:border-box}body{margin:0}
.screen{position:relative;overflow:hidden;background:var(--win);color:var(--ink);
font:10px/13px -apple-system,BlinkMacSystemFont,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.r{display:flex;align-items:center}.g{flex:1}.m{color:var(--mid)}.b{font-weight:600}.w{white-space:nowrap}
.top{height:45px;border-bottom:1px solid var(--line);padding:0 16px;position:relative}
.top b{position:absolute;left:0;right:0;text-align:center;font:600 15px/20px -apple-system,system-ui,sans-serif}
.body{padding:14px 16px 0}
.sec{margin-bottom:10px}
.head{height:20px;margin-bottom:1px;padding-left:10px;gap:8px}
.head h3{margin:0;font:700 13px/16px -apple-system,system-ui,sans-serif;white-space:nowrap}.head h3 i{font-style:normal;color:var(--mid);font-weight:600}
.btn{height:20px;border-radius:5px;background:var(--btn);padding:0 10px;font-size:11px;line-height:20px;white-space:nowrap}
.box{background:var(--box);border-radius:12px;padding:5px;position:relative}
.list>*+*{margin-top:8px}
.sw{width:10px;height:10px;border-radius:2px;flex:none}
.th{font-weight:600;color:var(--mid)}
.row{height:16px;border-radius:4px}.row.on{background:var(--hover);box-shadow:0 0 0 3px var(--hover)}
.num{text-align:right;color:var(--mid);flex:none}
.mono{font-family:ui-monospace,Menlo,monospace;color:var(--mid)}
.tile{position:absolute;border-radius:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;
gap:1px;overflow:hidden;white-space:nowrap}
.tile .r{gap:3px;font-weight:600}.tile::before{content:"";position:absolute;inset:0;background:var(--t);opacity:var(--o)}
.tile>*{position:relative}
.ask{border-radius:6px;border:1px solid color-mix(in srgb,var(--red) 50%,transparent);padding:8px;
background:color-mix(in srgb,var(--red) 2%,var(--mat));backdrop-filter:blur(8px)}
.ask p{margin:0 0 4px}.ask .r{justify-content:flex-end;gap:8px}
.ask .btn{background:color-mix(in srgb,var(--ink) 14%,transparent)}
.ask .btn.go{background:var(--red);color:#fff}
.err{color:var(--red)}
.pill{background:var(--mat);border-radius:9px;padding:2px 6px;gap:4px;display:inline-flex;align-items:center;backdrop-filter:blur(8px)}
.menu{position:absolute;background:var(--menu);border:1px solid var(--edge);border-radius:12px;padding:5px;
box-shadow:0 8px 24px rgba(0,0,0,.28);font-size:13px;line-height:22px;backdrop-filter:blur(20px);z-index:3}
.menu div{display:flex;padding:0 11px;white-space:nowrap;border-radius:6px}.menu.tick div{padding-left:22px;position:relative}
.menu.tick i{position:absolute;left:7px;font-style:normal}.menu .off{color:var(--dim)}
.menu kbd{font:inherit;color:var(--mid);margin-left:auto;padding-left:28px}.menu hr{border:0;border-top:1px solid var(--edge);margin:5px 11px}
.form{padding:20px;font-size:13px;line-height:16px}
.grp{background:var(--box);border-radius:10px;padding:0 10px}
.grp>.r{height:37.5px}.grp>.r.tall{height:45px}.grp>*+*{border-top:1px solid var(--fline)}
.foot{font-size:10px;line-height:13px;color:var(--mid);padding:10px 10px 0;width:392px}
.pick{width:20px;height:20px;border-radius:10px;background:var(--fbtn);display:flex;align-items:center;justify-content:center;margin:0 3px 0 12px}
.fbtn{height:24px;border-radius:6px;background:var(--fbtn);padding:0 12px;line-height:24px}
.tog{width:36px;height:16px;border-radius:8px;background:var(--off);padding:1px;display:flex}
.tog::after{content:"";width:21px;height:14px;border-radius:7px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.tog.on{background:var(--accent);justify-content:flex-end}
.chk{width:16px;height:16px;border-radius:4px;background:var(--off);margin-right:5px;display:flex;align-items:center;justify-content:center}
.chk.on{background:var(--accent);color:#fff}
.bar{height:32px;padding:0 10px;font:600 13px/32px -apple-system,system-ui,sans-serif;gap:8px}
.dot{width:12px;height:12px;border-radius:6px}
.wall{position:absolute;inset:0;background:var(--wall)}
.mb{position:absolute;left:0;right:0;top:0;height:28px;padding:0 14px;gap:16px;justify-content:flex-end;
background:color-mix(in srgb,var(--win) 35%,transparent);font-size:13px;line-height:28px}
.mem{gap:5px;padding:0 7px;height:22px;line-height:22px;border-radius:5px;font-weight:500}
.pop{position:absolute;width:380px;height:540px;border-radius:14px;overflow:hidden;background:var(--win);
box-shadow:0 0 0 .5px var(--edge),0 12px 40px rgba(0,0,0,.35)}
.arrow{position:absolute;width:20px;height:10px;background:var(--win);clip-path:polygon(50% 0,100% 100%,0 100%)}
.gl .pop,.gl .arrow{background:var(--glass)}.gl .pop{backdrop-filter:blur(30px)}
.gl .box{background:color-mix(in srgb,var(--ink) 5%,transparent)}
.alert{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:260px;border-radius:18px;padding:18px 16px 16px;
background:var(--menu);box-shadow:0 0 0 .5px var(--edge),0 16px 50px rgba(0,0,0,.35);font-size:11px;line-height:14px}
.alert b{display:block;font-size:13px;line-height:16px;margin:12px 0 6px}
.alert .do{height:28px;border-radius:14px;background:var(--fbtn);font-size:13px;line-height:28px;text-align:center;margin-top:8px}
.alert .do.go{background:var(--accent);color:#fff}
"""

kit = Kit(HERE.parent, CSS)
VI = json.loads((HERE / "vi.json").read_text())
SIZE = (380, 540)
lang = "en"


def t(text, *args):
    """The app's text in the current language."""
    out = VI[text] if lang == "vi" else text
    for arg in args:
        out = out.replace("%@", str(arg), 1)
    return escape(out, quote=False)


# ---------------------------------------------------------------- icons


def line(d, size, width=1.3, box=24, style=""):
    return (
        f'<svg aria-hidden="true" width="{size}" height="{size}" viewBox="0 0 {box} {box}" fill="none" stroke="currentColor" '
        f'stroke-width="{width * box / size:.2f}" stroke-linecap="round" stroke-linejoin="round" '
        f'style="flex:none;display:block;{style}"><path d="{d}"/></svg>'
    )


def gear():
    points = []
    for i in range(32):  # 8 teeth of 4 points
        r = 11 if i % 4 in (1, 2) else 8.6
        a = math.radians(i * 11.25 + (3 if i % 4 == 1 else -3 if i % 4 == 2 else 0))
        points.append(f"{12 + r * math.cos(a):.1f} {12 + r * math.sin(a):.1f}")
    return "M" + "L".join(points) + "ZM15.6 12a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1 7.2 0"


WAVE = "M2 13h4l2-5 3 13 4-18 2.5 10H22"
AGAIN = "M20 13a8 8 0 1 1-4.500-7.200M12 2l4.200 3.800L12 9.500"
UP, DOWN, TICK, CROSS = "M5 15l7-6 7 6", "M5 9l7 6 7-6", "M6 13l4 5 8-12", "M5 5l14 14M19 5L5 19"
PICK = "M7 9l5-5 5 5M7 15l5 5 5-5"
CHIP = "M3 7h18v9H3zM7 10h3v3H7zM14 10h3v3h-3zM6 16v3M10 16v3M14 16v3M18 16v3"

APP_ICONS = {
    "Safari": ("#f4f6f8", '<circle cx="8" cy="8" r="5.900" fill="#1e8cf0"/><path d="M11.500 4.500L9 9 7 7z" fill="#ff4b3e"/><path d="M4.500 11.500L7 7l2 2z" fill="#fff"/>'),
    "Mail": ("#2a8df7", '<rect x="3" y="4.700" width="10" height="6.800" rx="1" fill="#fff"/><path d="M3.300 5.200L8 9l4.700-3.800" fill="none" stroke="#2a8df7"/>'),
    "node": ("#1d1f21", '<path d="M3 4.500h4" stroke="#36c76a"/>'),
    "Messages": ("#3ddc5a", '<ellipse cx="8" cy="7.600" rx="5" ry="4.200" fill="#fff"/><path d="M5 10.500l-.6 2.300 2.600-1.300z" fill="#fff"/>'),
    "Notes": ("#fbfbf8", '<path d="M0 4.800V4a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v.8z" fill="#ffd22e"/><path d="M3 8h10M3 11h10" stroke="#cfcfca"/>'),
    "Music": ("#fb3350", '<path d="M6 11.500V4.800l5-1v6.700" fill="none" stroke="#fff" stroke-width="1.200"/><circle cx="4.900" cy="11.500" r="1.400" fill="#fff"/><circle cx="9.900" cy="10.500" r="1.400" fill="#fff"/>'),
    "MemStats": ("#1f6feb", '<path d="M2.500 8.500h2l1.500-4 2.500 7.500 1.800-5 1 1.500h2.200" fill="none" stroke="#fff" stroke-linejoin="round"/>'),
}


def app_icon(name, size=16):
    color, art = APP_ICONS[name]
    return (
        f'<svg aria-hidden="true" width="{size}" height="{size}" viewBox="-.5 -.5 17 17" style="flex:none">'
        f'<rect width="16" height="16" rx="4" fill="{color}" stroke="rgba(128,128,128,.35)" stroke-width=".5"/>{art}</svg>'
    )


# ---------------------------------------------------------------- sample data

TOTAL, USED = 16, 11.30
USERS = [("alice", 6.24, "--brown"), ("bob", 2.71, "--teal"), ("carol", 1.07, "--mint"), ("Unattributed Used", 1.27, "--rest")]
SMALL_USERS = [("alice", 6.24, "--brown"), ("bob", 2.71, "--teal"), ("carol", 0.62, "--mint"), ("Others", 0.45, "--gray"), ("Unattributed Used", 1.27, "--rest")]
FREE = ("Free", 4.70, "--green")
# name, processes, GB, tone (-3 much lower ... 3 much higher)
APPS = [("Safari", 3, 5.25, 1), ("Mail", 1, 1.27, -2), ("node", 1, 1.12, 3), ("Messages", 1, 1.07, 0), ("Notes", 1, 0.684, -1), ("Music", 1, 0.635, -3)]
ALICE_APPS = [("Safari", 2, 3.22, 1), ("Mail", 1, 1.27, -2), ("node", 1, 1.12, 3), ("Music", 1, 0.635, -3)]
# user, pid, name, GB, tone, icon
WEB = "com.apple.WebKit.WebContent"
PROCS = [
    ("alice", 501, "Safari", 2.34, 2, "Safari"), ("bob", 601, "Safari", 2.03, 0, "Safari"),
    ("alice", 502, "Mail", 1.27, -2, "Mail"), ("alice", 812, "node", 1.12, 3, "node"),
    ("carol", 701, "Messages", 1.07, 0, "Messages"), ("alice", 511, WEB, 0.8789, 0, "Safari"),
    ("bob", 602, "Notes", 0.684, -1, "Notes"), ("alice", 503, "Music", 0.635, -3, "Music"),
]


def gb(value):
    return f"{value:.2f} GB" if value >= 1 else f"{round(value * 1024)} MB"


def percent(value):
    return f"{value / TOTAL * 100:.0f}%"


def used_at(i):
    return USED if i == 35 else 10.95 + 0.5 * math.sin(i / 5.5)


# ---------------------------------------------------------------- popover parts


def head(title, button, count=None, user=None, clear=False):
    name = t(title) + (f" ({count})" if count is not None else "")
    who = f" <i>· {user}</i>" if user else ""
    wipe = f'<span class="btn">{t("Clear Filter")}</span>' if clear else ""
    return f'<div class="r head"><h3>{name}{who}</h3><span class="g"></span>{wipe}<span class="btn">{t(button)}</span></div>'


def section(top, content, style=""):
    return f'<div class="sec">{top}<div class="box" style="{style}">{content}</div></div>'


def loading(height):
    return f'<div class="r m" style="height:{height}px;justify-content:center">{t("Loading…")}</div>'


def donut(focus):
    out, start, c = "", 0, 65
    slices = USERS + [FREE]
    whole = sum(s[1] for s in slices)
    for name, value, color in slices:
        r1 = 65 if name == focus else 60.5
        a0, a1 = start, start + value / whole * 2 * math.pi
        start = a1
        def at(r, a, side):
            a += side * 1 / r  # a 2 pt gap that stays even from the hole to the edge
            return f"{c + r * math.sin(a):.2f} {c - r * math.cos(a):.2f}"
        big = 1 if a1 - a0 > math.pi else 0
        out += (
            f'<path d="M{at(r1, a0, 1)}A{r1} {r1} 0 {big} 1 {at(r1, a1, -1)}L{at(37.5, a1, -1)}'
            f'A37.500 37.500 0 {big} 0 {at(37.5, a0, 1)}Z" fill="var({color})" opacity="{1 if not focus or name == focus else .35}"/>'
        )
    label, value = (t("Used RAM"), USED) if not focus else (t(focus) if focus == "Free" else focus, dict((s[0], s[1]) for s in slices)[focus])
    return (
        f'<div style="position:relative;width:130px;height:130px;flex:none"><svg width="130" height="130" style="display:block">{out}</svg>'
        f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px">'
        f'<span class="m" style="font-weight:500">{label}</span><span class="b">{percent(value)}</span></div></div>'
    )


def bar(focus):
    parts = "".join(
        f'<div style="flex:{v} 0 0;background:var({c});opacity:{1 if not focus or n == focus else .35}"></div>' for n, v, c in USERS + [FREE]
    )
    return f'<div style="display:flex;gap:2px;height:18px;border-radius:4px;overflow:hidden">{parts}</div>'


def top_users(style="donut", user=None, focus=None, ready=True):
    top = head("Top Users", "Bar" if style == "donut" else "Donut", clear=bool(user))
    if not ready:
        return section(top, loading(150))
    focus = focus or user
    rows = "".join(
        f'<div class="r" style="height:13px;border-radius:4px;{"background:var(--hover);box-shadow:0 0 0 3px var(--hover)" if n == focus and n != user else ""}">'
        f'<span class="sw" style="background:var({c})"></span><span class="g w{" b" if n == user else ""}" style="padding-left:6px">'
        f'{t(n) if n in ("Others", "Unattributed Used") else n}</span><span class="num">{gb(v)}</span><span class="num" style="width:38px">{percent(v)}</span></div>'
        for n, v, c in USERS
    )
    rows = f'<div class="list g">{rows}</div>'
    total = {s[0]: s[1] for s in USERS + [FREE]}
    if not focus:
        name, sums = t("All Users"), t("Used %@ / %@", gb(USED), gb(TOTAL))
    elif focus == "Free":
        name, sums = t("Free"), t("%@ / Total %@", gb(FREE[1]), gb(TOTAL))
    else:
        name, sums = focus, t("%@ / Used %@", gb(total[focus]), gb(USED))
    if style == "donut":
        chart = f'<div class="r" style="gap:12px">{donut(focus)}{rows}</div>'
    else:
        chart = f'{bar(focus)}<div style="padding-top:10px">{rows}</div>'
    foot = f'<div class="r" style="padding-top:10px;height:24px"><span class="b g">{name}</span><span class="m">{sums}</span></div>'
    return section(top, chart + foot)


PRESSURE = {"Normal": "--green", "Warning": "--orange", "Critical": "--red"}


def levels(pressure):
    def at(i):
        if pressure == "Normal" or i <= 20:
            return "Normal"
        return pressure if i > 28 else "Warning"
    return [at(i) for i in range(36)]


def line_chart(pressure, user):
    left, right, top, bottom, step = 39, 338, 0, 127, 299 / 24
    x = lambda i: left + (i - 11) * step
    y = lambda v: bottom - v / 16 * 127
    out = ""
    for v in range(0, 17, 4):
        out += f'<path d="M35 {y(v):.1f}H338" stroke="var(--grid)" stroke-width=".7"/>'
        out += f'<text x="30.500" y="{y(v) + 4:.1f}" text-anchor="end">{v} GB</text>'
    for k, label in enumerate(("10:28:17", "10:28:47", "10:29:17", "10:29:47")):
        gx = left + step + k * 6 * step
        out += f'<path d="M{gx:.1f} 0V127" stroke="var(--grid)" stroke-width=".7" stroke-dasharray="3 3"/>'
        out += f'<text x="{gx + 4:.1f}" y="142">{label}</text>'
    marks = levels(pressure)
    for level, color in PRESSURE.items():
        run = [i for i in range(11, 36) if marks[i] == level]
        if not run:
            continue
        run = ([run[0] - 1] if run[0] > 11 else []) + run
        points = "L".join(f"{x(i):.1f} {y(used_at(i)):.1f}" for i in run)
        out += f'<path d="M{points}V127H{x(run[0]):.1f}Z" fill="var({color})" opacity=".18"/>'
        out += f'<path d="M{points}" fill="none" stroke="var({color})" stroke-width="2"/>'
    if user:
        v = y(dict((u[0], u[1]) for u in USERS)[user])
        out += f'<path d="M39 {v:.1f}H338" stroke="var(--brown)" stroke-width="1.500" stroke-dasharray="5 3"/>'
    return f'<svg width="338" height="145" style="display:block;overflow:visible" font-size="11" fill="var(--mid)">{out}</svg>'


def heatmap(pressure):
    values = [used_at(i) for i in range(36)]
    low, high, marks = min(values), max(values), levels(pressure)
    out, first = "", 24 * 7 - 36
    for k in range(24 * 7):
        color, alpha = "var(--empty)", 1
        if k >= first:
            i = k - first
            level = min(4, int((values[i] - low) / (high - low) * 4) + 1)
            color = f"var({PRESSURE[marks[i]]})"
            alpha = 1 if marks[i] != "Normal" else 0.2 + 0.2 * level
        out += f'<rect x="{5 + k // 7 * 14}" y="{k % 7 * 14}" width="11" height="11" rx="2.500" fill="{color}" opacity="{alpha:.2f}"/>'
    return f'<svg width="338" height="95" style="display:block">{out}</svg>'


def key(color, text):
    return f'<span class="r w" style="gap:4px"><span class="sw" style="background:var({color})"></span>{text}</span>'


def scale(low, high, colors):
    cells = "".join(f'<span class="sw" style="background:var({c});opacity:{o:.2f}"></span>' for c, o in colors)
    return f'<div class="r m" style="gap:3px"><span style="margin-right:1px">{t(low)}</span>{cells}<span style="margin-left:1px">{t(high)}</span></div>'


def history(style="line", pressure="Normal", user=None, hint=None, ready=True):
    top = head("History", "Heatmap" if style == "line" else "Line", 36 if ready else 0)
    mode = f'{t("Active")} ({"5 giây" if lang == "vi" else "5s"})'  # an open popover is always active
    status = f'<div class="r"><span class="g">{t("Sampling")}</span><span>{mode}</span></div>'
    if not ready:
        return section(top, status + f'<div style="padding-top:8px">{loading(120)}</div>')
    color = PRESSURE[pressure]
    keys = key(color, t("Used %@", gb(USED))) + key("--gray", t("Swap %@", "512 MB")) + key(color, t("Pressure %@", t(pressure)))
    if user and style == "line":
        keys += key("--brown", t("Selected"))
    keys = f'<div class="m" style="display:flex;flex-wrap:wrap;gap:4px 10px;padding-top:8px">{keys}</div>'
    if style == "heatmap":
        greens = [("--green", 0.2 + 0.2 * n) for n in range(1, 5)]
        keys += f'<div style="padding-top:4px">{scale("Less", "More", greens + [("--orange", 1), ("--red", 1)])}</div>'
    if hint:
        keys += f'<div class="m" style="padding-top:8px">{key("--teal", hint)}</div>'
    chart = line_chart(pressure, user) if style == "line" else heatmap(pressure)
    return section(top, status + f'<div style="padding-top:8px">{chart}</div>' + keys)


def squarify(values, w, h):
    """The app's layout: rows of tiles kept as close to square as they can be."""
    areas = [v / sum(values) * w * h for v in values]
    x = y = 0
    out, i = [], 0
    while i < len(areas):
        side = min(w, h)
        def worst(row):
            s = sum(row)
            return max(side**2 * max(row) / s**2, s**2 / (side**2 * min(row)))
        j = i + 1
        while j < len(areas) and worst(areas[i:j + 1]) <= worst(areas[i:j]):
            j += 1
        row = areas[i:j]
        if w >= h:
            thick, at = sum(row) / h, y
            for a in row:
                out.append((x, at, thick, a / thick))
                at += a / thick
            x, w = x + thick, w - thick
        else:
            thick, at = sum(row) / w, x
            for a in row:
                out.append((at, y, a / thick, thick))
                at += a / thick
            y, h = y + thick, h - thick
        i = j
    return out


def middle(text, room):
    """Cuts the middle out of a name, as the app does, by an average letter width."""
    keep = int(room / 6.4)
    if len(text) <= keep + 1:
        return text
    return text[: (keep) // 2].rstrip() + "…" + text[-((keep - 1) // 2):]


def treemap(tiles, over=""):
    """tiles: name, icon, GB, tone, extra lines."""
    out = ""
    for (name, icon, _, tone, lines), (x, y, w, h) in zip(tiles, squarify([tile[2] for tile in tiles], 338, 200)):
        w, h = w - 2, h - 2
        color = "--red" if tone > 0 else "--green" if tone < 0 else "--gray"
        alpha = 0.35 + 0.65 * abs(tone) / 3 if tone else 0.3
        room = int((h - 6) / 13) - 1
        if w >= 36 and room >= 0:
            # The memory line stays longest, then the PID or process count, then the user.
            keep = sorted(sorted(range(len(lines)), key=lambda k: lines[k][1])[:room])
            badge = app_icon(icon, 13) if w >= 60 else ""
            text = f'<span class="r">{badge}{escape(middle(name, w - 22))}</span>' + "".join(f"<span>{lines[k][0]}</span>" for k in keep)
        else:
            text = app_icon(icon)
        ink = ";color:#fff" if tone == 3 else ""
        out += f'<div class="tile" style="left:{x + 1:.1f}px;top:{y + 1:.1f}px;width:{w:.1f}px;height:{h:.1f}px;--t:var({color});--o:{alpha:.2f}{ink}">{text}</div>'
    tones = [("--red" if n > 0 else "--green" if n < 0 else "--gray", 0.35 + 0.65 * abs(n) / 3 if n else 0.3) for n in range(-3, 4)]
    return (
        f'<div style="position:relative;height:200px">{out}{over}</div><div style="padding-top:8px">{scale("Lower", "Higher", tones)}</div>'
        f'<div style="color:var(--dim);padding-top:2px">{t("Change since last sample")}</div>'
    )


def count_text(n):
    return f'{n} {t("process" if n == 1 else "processes")}'


def quitting(text):
    dots = "".join(
        f'<path d="M6 1v2.500" transform="rotate({k * 45} 6 6)" opacity="{.25 + k * .09:.2f}"/>' for k in range(8)
    )
    return f'<span class="pill"><svg width="12" height="12" stroke="currentColor" stroke-width="1.200" stroke-linecap="round">{dots}</svg>{text}</span>'


def busy(cells, text):
    return f'<div style="position:relative"><div class="r row" style="opacity:.4">{cells}</div><div style="position:absolute;right:0;top:-.5px">{quitting(text)}</div></div>'


def ask(question, notes=(), go="Quit"):
    lines = "".join(f'<p class="m" style="margin-bottom:4px">{t(n)}</p>' for n in notes)
    return (
        f'<div class="ask"><p class="b">{question}</p>{lines}<div class="r"><span class="btn">{t("Cancel")}</span>'
        f'<span class="btn go">{t(go)}</span></div></div>'
    )


def failed(text):
    return f'<div class="r err" style="align-items:flex-start;gap:6px"><span class="g">{text}</span><span style="color:var(--ink);margin-right:-1px">{line(CROSS, 11)}</span></div>'


def top_apps(style="list", user=None, state="ready", swap=None, after=None, over="", hover=None):
    """swap and after: {app name: HTML} drawn instead of, or under, a row."""
    apps = {"ready": ALICE_APPS if user else APPS}.get(state, [])
    top = head("Top Apps", "Treemap" if style == "list" else "List", len(apps), user)
    if not apps:
        return section(top, f'<div class="m">{t("Loading…" if state == "loading" else "No app data available")}</div>')
    if style == "treemap":
        return section(top, treemap([(n, n, v, tone, [(gb(v), 0), (count_text(c), 1)]) for n, c, v, tone in apps], over))
    out = f'<div class="r th"><span class="g" style="padding-left:22px">{t("APP")}</span><span style="width:50px;text-align:right">{t("PROCS")}</span><span style="width:72px;text-align:right">{t("MEM")}</span></div>'
    for name, count, value, _ in apps:
        cells = f'{app_icon(name)}<span class="g" style="padding-left:6px">{name}</span><span class="num" style="width:50px">{count}</span><span class="num" style="width:72px">{gb(value)}</span>'
        if swap and name in swap:
            out += swap[name](cells)
        else:
            out += f'<div class="r row{" on" if name == hover else ""}">{cells}</div>'
        out += (after or {}).get(name, "")
    return section(top, f'<div class="list">{out}</div>')


def top_processes(style="list", user=None, state="ready", swap=None, after=None, over="", hover=None, error=None, procs=PROCS):
    procs = [p for p in procs if not user or p[0] == user] if state == "ready" else []
    top = head("Top Processes", "Treemap" if style == "list" else "List", len(procs), user)
    if not procs:
        out = f'<div class="m">{t("Loading…" if state == "loading" else "No process data available")}</div>'
    elif style == "treemap":
        out = treemap([
            (n, icon, v, tone, [(f"PID {pid}", 1), (gb(v), 0)] + ([] if user else [(who, 2)])) for who, pid, n, v, tone, icon in procs
        ], over)
    else:
        user_head = t("USER").replace(" ", "<br>")
        out = f'<div class="r th"><span style="width:66px">{user_head}</span><span style="width:80px">PID</span><span class="g">{t("PROCESS")}</span><span>{t("MEM")}</span></div>'
        for who, pid, name, value, _, icon in procs:
            short = "com.apple….ebContent" if name == WEB else name
            cells = f'<span class="mono" style="width:66px">{who}</span><span class="m" style="width:58px">{pid}</span>{app_icon(icon)}<span class="g" style="padding-left:6px">{short}</span><span class="num">{gb(value)}</span>'
            if swap and pid in swap:
                out += swap[pid](cells)
            else:
                out += f'<div class="r row{" on" if pid == hover else ""}">{cells}</div>'
            out += (after or {}).get(pid, "")
        out = f'<div class="list">{out}</div>'
    if error:
        out += f'<div class="err" style="padding-top:8px">{error}</div>'
    return section(top, out)


def popover(*sections):
    return (
        f'<div class="r top">{line(WAVE, 16, 1.1, style="margin-left:4px")}<b>MemStats</b><span class="g"></span>{line(AGAIN, 15, 1.1, style="margin-right:16px")}'
        f'{line(gear(), 15, 1.1, style="margin-right:4.500px")}</div><div class="body">{"".join(sections)}</div>'
    )


def menu(items, style, tick=False):
    """items: text, or (text, shortcut or None, mark, enabled), or None for a line."""
    out = ""
    for item in items:
        if item is None:
            out += "<hr>"
            continue
        text, short, mark, on = item if isinstance(item, tuple) else (item, None, "", True)
        out += f'<div{"" if on else " class=off"}>{f"<i>{mark}</i>" if mark else ""}{t(text)}{f"<kbd>{short}</kbd>" if short else ""}</div>'
    return f'<div class="menu{" tick" if tick else ""}" style="{style}">{out}</div>'


def status(text="RAM 83%", color="var(--green)", on=False, icon=True):
    back = "background:color-mix(in srgb,var(--ink) 14%,transparent);" if on else ""
    return f'<span class="r mem" style="{back}color:{color}">{line(CHIP, 16, 1.2) if icon else ""}{text}</span>'


def desktop(item, over="", glass=False):
    return (
        f'<div class="{"gl" if glass else ""}"><div class="wall"></div><div class="r mb">{item}<span>{"Th 6 25 thg 12  10:30" if lang == "vi" else "Fri Dec 25  10:30 AM"}</span></div>{over}</div>'
    )


# name, text, has an icon
BAR_STYLES = [("Icon and RAM", "RAM 71%", True), ("Icon and percent", "71%", True), ("Percent only", "71%", False), ("Icon only", "", True), ("Icon and size", "11.3 GB", True)]


def style_menu(picked="Icon and RAM"):
    return menu([(n, None, "✓" if n == picked else "", True) for n, _, _ in BAR_STYLES], f"right:{216 if lang == 'vi' else 181}px;top:80px", tick=True)


def options(approval=False):
    login = ("Open at Login (needs approval)", None, "–", True) if approval else ("Open at Login", None, "✓", True)
    return menu(
        [login, ("Show System Users", None, "✓", True), ("Menu bar", "›", "", True), None, ("Settings…", "⌘,", "", True), "Support Us…", "About", ("Quit", "⌘Q", "", True)],
        "right:20px;top:30px", tick=True,
    )


# ---------------------------------------------------------------- settings


def group(*rows):
    return f'<div class="grp">{"".join(rows)}</div>'


def pick(label, value):
    return f'<div class="r"><span class="g">{t(label)}</span>{value}<span class="pick">{line(PICK, 13, 1.4)}</span></div>'


def toggle(label, on):
    return f'<div class="r"><span class="g">{t(label)}</span><span class="tog{" on" if on else ""}"></span></div>'


def button(label, text):
    return f'<div class="r tall"><span class="g">{t(label)}</span><span class="fbtn">{t(text)}</span></div>'


def foot(text, gap=30):
    return f'<div class="foot" style="padding-bottom:{gap}px">{text}</div>'


def settings(rows, glass=False, approval=False, reset=True, language="English", theme="System"):
    """rows: section, style, shown."""
    sections = ""
    for i, (name, style, shown) in enumerate(rows):
        arrow = lambda d, off: line(d, 13, 1.2, style=f'margin-left:11px;opacity:{.3 if off else .65}')
        mark = f'<span class="chk{" on" if shown else ""}">{line(TICK, 12, 1.8) if shown else ""}</span>'
        sections += (
            f'<div class="r tall">{mark}<span class="g">{t(name)}</span><span class="r" style="opacity:{1 if shown else .35}">{t(style)}'
            f'<span class="pick" style="margin-right:0">{line(PICK, 13, 1.4)}</span></span>{arrow(UP, i == 0)}{arrow(DOWN, i == len(rows) - 1)}</div>'
        )
    sections += f'<div class="r tall"><span class="g"></span><span class="fbtn" style="{"" if reset else "opacity:.4"}">{t("Reset to Default")}</span></div>'
    glass_rows = [toggle("Glass background", glass)]
    if glass:
        glass_rows.append(f'<div class="r"><span class="g">{t("Glass opacity")}</span><span class="m">52%</span></div>')
        glass_rows.append(
            '<div class="r" style="height:36px"><div style="position:relative;flex:1;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--accent) 52%,var(--off) 52%)">'
            '<span style="position:absolute;left:calc(52% - 10px);top:-5px;width:20px;height:16px;border-radius:8px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3)"></span></div></div>'
        )
    seconds = "5 giây" if lang == "vi" else "5 seconds"
    slow = t("With the popover closed, RAM updates at most every %lld seconds and top processes at most every %lld seconds. Shorter intervals use more CPU, mostly for top processes.")
    slow = slow.replace("%1$lld", "15").replace("%2$lld", "60").replace("%lld", "15", 1).replace("%lld", "60")
    gap = '<div style="height:10px"></div>'
    body = (
        group(pick("Theme", t(theme)), pick("Language", language), pick("Menu bar", t("Icon and RAM")))
        + f'<div class="b" style="padding:31px 10px 9.500px">{t("Popover sections")}</div>' + f'<div class="grp">{sections}</div>'
        + foot(t("Choose which sections show, their order and style. At least one stays shown."))
        + group(*glass_rows) + foot(t("Shows the desktop behind the window. Ignored when Reduce Transparency is on."))
        + group(pick("Update interval", seconds), pick("Update interval for top processes", seconds)) + foot(slow)
        + group(pick("Number of top apps", 8), pick("Number of top processes", 8)) + gap
        + group(toggle("Open at Login", True), toggle("Show System Users", True))
        + (foot(t("Approve in System Settings > General > Login Items & Extensions, or turn it off to cancel.")) if approval else gap)
        + group(f'<div class="r"><span class="g">{t("Version")}</span><span class="m">1.4.0 (12)</span></div>', button("Updates", "Check for Updates…"), button("Feedback", "Report a Bug…"))
        + foot(t("Opens GitHub in your browser. Report a Bug fills in app, Mac and settings details."))
        + group(button("Support Us", "Sponsor this project"))
    )
    lights = "".join(f'<span class="dot" style="background:{c}"></span>' for c in ("#ff5f57", "#d0d0d0", "#d0d0d0"))
    return f'<div class="r bar">{lights}{t("MemStats Settings")}</div><div class="form">{body}</div>'


def alert(title, text, *buttons):
    parts = "".join(f'<div class="do{" go" if i == 0 else ""}">{t(b)}</div>' for i, b in enumerate(buttons))
    return f'<div class="wall"></div><div class="alert">{app_icon("MemStats", 44)}<b>{t(title)}</b>{VI.get(text, text) if lang == "vi" else text}{parts}</div>'


# ---------------------------------------------------------------- boards

DESK = (760, 600)
FORCE = ("Unsaved changes will be lost.", "Processes of other users keep running.")


def on_desktop(content, glass=False):
    over = f'<div class="arrow" style="right:240px;top:30px"></div><div class="pop" style="right:60px;top:40px">{content}</div>'
    return desktop(status("RAM 71%", on=True) + '<span style="width:52px"></span>', over, glass)


def at_bottom(content):
    return f'<div style="position:absolute;left:6px;right:6px;bottom:6px;backdrop-filter:blur(8px);border-radius:6px">{content}</div>'


kit.section("Popover")
kit.board("Pop-1", "Default sections", popover(top_users(), history(), top_apps(), top_processes()), SIZE)
kit.board("Pop-2", "Bar and heatmap, memory warning", popover(top_users("bar"), history("heatmap", "Warning"), top_apps(), top_processes()), SIZE)
kit.board("Pop-3", "Apps and processes as lists", popover(top_apps(), top_processes()), SIZE)
kit.board("Pop-4", "Apps and processes as treemaps", popover(top_apps("treemap"), top_processes("treemap")), SIZE)
kit.board("Pop-5", "Under the menu bar item", on_desktop(popover(top_users(), history(), top_apps())), DESK)
kit.board("Pop-6", "Glass background", on_desktop(popover(top_users("bar"), history("heatmap"), top_apps()), glass=True), DESK)
USERS, NORMAL = SMALL_USERS, USERS
kit.board("Pop-7", "Small users grouped as Others", popover(top_users(), history(), top_apps()), SIZE)
USERS = NORMAL

kit.section("One user")
kit.board("Filter-1", "User picked, donut", popover(top_users(user="alice"), history(user="alice"), top_apps(user="alice"), top_processes(user="alice")), SIZE)
kit.board("Filter-2", "User picked, bar", popover(top_users("bar", user="alice"), top_apps(user="alice")), SIZE)
kit.board("Filter-3", "Pointer over a user", popover(top_users(focus="bob"), history(), top_apps()), SIZE)
kit.board("Filter-4", "Pointer over free memory", popover(top_users("bar", focus="Free"), history("heatmap"), top_apps()), SIZE)
kit.board("Filter-5", "Lists and treemap for one user", popover(top_apps("treemap", user="alice"), top_processes(user="alice")), SIZE)

kit.section("States")
kit.board("State-loading", "Before the first sample", popover(top_users(ready=False), history(ready=False), top_apps(state="loading"), top_processes(state="loading")), SIZE)
kit.board("State-empty", "No data", popover(top_apps(state="empty"), top_processes(state="empty")), SIZE)
kit.board("State-hint", "Critical memory, a user growing fast", popover(top_users(), history(pressure="Critical", hint=t("%@ jumped by %@ since the last sample", "bob", "1.08 GB")), top_apps()), SIZE)
kit.board("State-error", "Sampling failed", popover(top_apps(), top_processes(error="Process: Could not read the process list")), SIZE)

kit.section("Quit a process")
SYSTEM = ("alice", 398, "loginwindow", 0.21, 0, "node")
OWN = ["Quit", "Force Quit", None, "Copy PID"]
OTHER = lambda why: [("Quit", None, "", False), ("Force Quit", None, "", False), (why, None, "", False)] + [None, "Copy PID"]
lists = lambda **k: popover(top_apps(), top_processes(**k))
kit.board("Quit-menu", "Right-click, your own process", lists(hover=812) + menu(OWN, "left:232px;top:364px"), SIZE)
kit.board("Quit-other", "Right-click, another user", lists(hover=601) + menu(OTHER("Belongs to another user"), "left:180px;top:340px"), SIZE)
kit.board("Quit-protected", "Right-click, protected process", lists(hover=398, procs=PROCS[:-1] + [SYSTEM]) + menu(OTHER("Protected system process"), "left:180px;top:366px"), SIZE)
kit.board("Quit-app", "Right-click, another user's app", popover(top_apps(hover="Messages"), top_processes()) + menu(OTHER("Belongs to another user")[:3], "left:150px;top:194px"), SIZE)
kit.board("Quit-confirm", "Confirm in a list", lists(swap={812: lambda _: ask(t("Quit “%@” (PID %lld)?", "node").replace("%lld", "812"))}), SIZE)
kit.board("Quit-force", "Confirm Force Quit", popover(top_apps(swap={"Safari": lambda _: ask(t("Force Quit “%@”?", "Safari"), FORCE, "Force Quit")}), top_processes()), SIZE)
kit.board("Quit-force-pid", "Confirm Force Quit in processes", lists(swap={812: lambda _: ask(t("Force Quit “%@” (PID %lld)?", "node").replace("%lld", "812"), FORCE[:1], "Force Quit")}), SIZE)
kit.board("Quit-helper", "Confirm an app with no Dock icon", popover(top_apps(swap={"node": lambda _: ask(t("Quit “%@”?", "node"))}), top_processes()), SIZE)
kit.board("Quit-force-map", "Confirm over a treemap", popover(top_apps("treemap", over=at_bottom(ask(t("Force Quit “%@”?", "Safari"), FORCE, "Force Quit"))), top_processes()), SIZE)
kit.board("Quit-progress", "Quitting, list", popover(top_apps(swap={"Mail": lambda c: busy(c, t("Quitting…"))}), top_processes()), SIZE)
kit.board("Quit-progress-map", "Quitting, treemap", popover(top_apps("treemap", over=f'<div style="position:absolute;left:0;right:0;bottom:6px;text-align:center">{quitting(t("Quitting “%@”…", "Mail"))}</div>'), top_processes()), SIZE)
kit.board("Quit-failed", "Still running, list", popover(top_apps(after={"Safari": failed(t("“%@” is still running. It may be asking you to save, or use Force Quit.", "Safari"))}), top_processes()), SIZE)
kit.board("Quit-failed-map", "Not running anymore, treemap", popover(top_apps("treemap", over=at_bottom(f'<div style="padding:8px;border-radius:6px;background:var(--mat)">{failed(t("The process is no longer running."))}</div>')), top_processes()), SIZE)
FAILS = [
    t("“%@” is still running. It may be asking you to save, or use Force Quit.", "Safari"), t("The process is no longer running."),
    t("The list was out of date. Nothing was quit."), t("You can only quit your own processes."),
    t("This process is protected and cannot be quit."), t("Could not quit the process: %@", "Operation not permitted"),
]
kit.board("Quit-fails", "Every failure text", '<div style="padding:16px;width:380px">' + "".join(f'<div class="box" style="margin-bottom:10px;padding:8px">{failed(f)}</div>' for f in FAILS) + "</div>", (380, 270))

kit.section("Menu bar")
BAR = (440, 250)
kit.board("Bar-menu", "Options menu", desktop(status("RAM 71%", on=True), options()), BAR)
kit.board("Bar-approval", "Options, login needs approval", desktop(status("RAM 71%", on=True), options(True)), BAR)
kit.board("Bar-styles-menu", "Options menu, picking a style", desktop(status("RAM 71%", on=True), options() + style_menu()), BAR)
kit.board("Bar-styles", "The 5 menu bar styles", '<div style="padding:14px 20px;font-size:13px">' + "".join(
    f'<div class="r" style="height:40px"><span style="width:180px">{status(v, icon=i)}</span><span class="m">{t(n)}</span></div>' for n, v, i in BAR_STYLES) + "</div>", (440, 228))
STATES = [("RAM 83%", "var(--green)", "Normal"), ("RAM 91%", "var(--orange)", "Warning"), ("RAM 97%", "var(--red)", "Critical"), ("RAM ‒‒%", "var(--mid)", "Before the first sample")]
kit.board("Bar-states", "Menu bar item states", '<div style="padding:18px 20px;font-size:13px">' + "".join(
    f'<div class="r" style="height:48px"><span style="width:180px">{status(v, c)}</span><span class="m">{n}</span></div>' for v, c, n in STATES) + "</div>", (440, 228))

kit.section("Settings")
DEFAULT = [("Top Users", "Donut", True), ("History", "Line", True), ("Top Apps", "List", True), ("Top Processes", "List", True)]
CUSTOM = [("Top Users", "Bar", True), ("History", "Heatmap", True), ("Top Processes", "List", True), ("Top Apps", "List", False)]
kit.board("Set-1", "Settings, default (the window shows 734 pt, the rest scrolls)", settings(DEFAULT, reset=False), (440, 1188))
kit.board("Set-2", "Settings, changed, login needs approval", settings(CUSTOM, glass=True, approval=True), (440, 1310))
NOTE = (440, 300)
kit.board("Alert-1", "Login needs approval", alert("Allow MemStats to open at login", "macOS needs your approval. Turn on MemStats in System Settings > General > Login Items & Extensions.", "Open System Settings", "Cancel"), NOTE)
kit.board("Alert-2", "Login could not change", alert("Could not update Open at Login", "Operation not permitted", "OK"), NOTE)

kit.section("Vietnamese")
lang = kit.lang = "vi"
kit.board("Vi-1", "Popover", popover(top_users(), history(), top_apps(), top_processes()), SIZE)
kit.board("Vi-2", "Lists", popover(top_apps(), top_processes()), SIZE)
kit.board("Vi-3", "Confirm Force Quit", popover(top_apps(swap={"Safari": lambda _: ask(t("Force Quit “%@”?", "Safari"), FORCE, "Force Quit")}), top_processes()), SIZE)
kit.board("Vi-4", "Options menu", desktop(status("RAM 71%", on=True), options()), BAR)
kit.board("Vi-6", "Options menu, picking a style", desktop(status("RAM 71%", on=True), options() + style_menu()), BAR)
kit.board("Vi-5", "Settings", settings(DEFAULT, reset=False, language="Tiếng Việt"), (440, 1188))
kit.save()
