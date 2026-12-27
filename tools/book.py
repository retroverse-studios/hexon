"""The picture book: the 64 landscapes with their longer readings, to read or print.

    python3 tools/book.py               writes public/hexon-book.pdf, 140 pages of A4 on its side

The paintings are the page's own (public/art/ink/), and the words are in words/ and src/core/words.json.
Needs Pillow, pypdf, Chrome (set CHROME to its path if it is elsewhere), pdftotext, and `pnpm install`
for the fonts. The Chinese is set in the computer's own font. It fails if a page does not fit, or if a
figure's words are not all on its page.
"""
import base64, html, io, json, os, re, subprocess, sys, tempfile

from PIL import Image
from pypdf import PdfReader, PdfWriter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "hexon-book.pdf")
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
NTH = ["First line", "Second line", "Third line", "Fourth line", "Fifth line", "Top line"]
FIGS = json.load(open(os.path.join(ROOT, "src", "core", "words.json"), encoding="utf8"))["figures"]
HALVES = [("Heaven", "111", "乾", "strong, and always going"), ("Lake", "110", "兌", "open and glad"), ("Fire", "101", "離", "bright, and it clings"),
          ("Thunder", "100", "震", "the jolt that starts things"), ("Wind", "011", "巽", "gentle, and gets in everywhere"), ("Water", "010", "坎", "deep, and it finds a way"),
          ("Mountain", "001", "艮", "still"), ("Earth", "000", "坤", "wide, and carries everything")]
AT = {f["lines"]: f for f in FIGS}
PAGE = lambda n: 2 * n + 9              # where the words of a figure are. Its painting is on the page before, facing them


def esc(t):
    """Straight quotes in the files, printers' quotes on the page."""
    return html.escape(re.sub(r'(^|[\s(])"', r"\1“", t).replace('"', "”").replace("'", "’"), quote=False)


def stop(t):
    """The cartridge leaves off a full stop where a line is full."""
    return t if t[-1] in ".?!" else t + "."


def long(voice):
    out = []
    for part in re.split(r"^# ", open(os.path.join(ROOT, "words", voice + ".txt"), encoding="utf8").read().strip(), flags=re.M)[1:]:
        number, now, to, *lines = part.strip().split("\n")
        assert int(number) == len(out) + 1 and to.startswith("> ") and [x[:2] for x in lines] == [f"{i} " for i in range(1, 7)]
        out.append({"now": now, "to": to[2:], "lines": [x[2:] for x in lines]})
    assert len(out) == 64
    return out


def data(b, kind):
    return f"data:{kind};base64," + base64.b64encode(b).decode()


def picture(path, size=None, quality=86):
    im, b = Image.open(os.path.join(ROOT, path)).convert("RGB"), io.BytesIO()
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(b, "JPEG", quality=quality, optimize=True)
    return data(b.getvalue(), "image/jpeg")


def painting(f, **k):
    return picture(f"public/art/ink/{f['number']:02d}.webp", **k)


def bars(lines, marked=()):
    return '<div class="bars">' + "".join(f'<i class="{"solid" if lines[i] == "1" else "broken"}{" red" if i in marked else ""}"></i>' for i in reversed(range(len(lines)))) + "</div>"


def figure(f, warm):
    first, rest = re.match(r"(.*?[.!?][\"”]?)(?:\s+(.*))?$", warm["now"]).groups()
    lines = "".join(f"<li><b>{NTH[i]}, {'solid' if f['lines'][i] == '1' else 'broken'}</b> {esc(t)}</li>" for i, t in enumerate(warm["lines"]))
    return f"""<section class="plate"><img src="{painting(f)}" alt="Ink landscape: {f['above'].lower()} above, {f['below'].lower()} below"></section>
<section class="figure" id="f{f['number']}"><div class="left"><header>{bars(f['lines'])}<div><p class="name"><span class="hanzi" lang="zh-Hant">{f['hanzi']}</span> {f['chinese']}</p><h2>{f['number']}. {esc(f['name'])}</h2><p>{f['above']} above, {f['below'].lower()} below</p></div></header>
<p class="first">{esc(first)}</p><p>{esc(rest or '')}</p><h3>When something is turning into it</h3><p>{esc(warm['to'])}</p>
<dl><div><dt>The funny one says</dt><dd>{esc(stop(f['says']['funny']['now']))}</dd></div><div><dt>The serious one says</dt><dd>{esc(stop(f['says']['serious']['now']))}</dd></div></dl></div>
<div><h3>When one of its lines is changing</h3><ol>{lines}</ol></div></section>"""


def page():
    warm = long("warm")
    font = lambda pack, f: data(open(os.path.join(ROOT, "node_modules", "@fontsource", pack, "files", f), "rb").read(), "font/woff2")
    head = "".join(f"<th scope=col>{bars(h[1])}{h[0]}</th>" for h in HALVES)
    finder = "".join(f"<tr><th scope=row>{bars(lo[1])}{lo[0]}</th>" + "".join(f'<td><a href="#f{AT[lo[1] + up[1]]["number"]}">{AT[lo[1] + up[1]]["number"]}<small>page {PAGE(AT[lo[1] + up[1]]["number"])}</small></a></td>' for up in HALVES) + "</tr>" for lo in HALVES)
    eight = "".join(f'<li><a href="#f{AT[h[1] * 2]["number"]}"><img src="{painting(AT[h[1] * 2], size=(580, 396))}" alt=""></a>{bars(h[1])}<p><b>{h[0]}</b> <span class="hanzi" lang="zh-Hant">{h[2]}</span><br>{h[3]}</p></li>' for h in HALVES)
    names = "".join(f'<li><a href="#f{f["number"]}"><span>{f["number"]}</span><span class="hanzi" lang="zh-Hant">{f["hanzi"]}</span><span>{f["chinese"]}</span><span>{esc(f["name"])}</span><span>{PAGE(f["number"])}</span></a></li>' for f in FIGS)
    form = '<div class="mine"><p>Date <u></u> My question <u class="long"></u></p><p>Six throws, the first one first: <b></b><b></b><b></b><b></b><b></b><b></b> Figure <u></u> turning into <u></u></p><p><u class="full"></u></p><p><u class="full"></u></p><p><u class="full"></u></p></div>' * 2
    pot, meet = FIGS[49], FIGS[43]
    pair = "".join(f'<div><img src="{painting(f, size=(870, 594))}" alt="">{bars(f["lines"], (4,))}<p><a href="#f{f["number"]}"><b>{f["number"]}. {f["name"]}</b></a></p></div>' for f in (pot, meet))
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>HEXON: sixty-four landscapes</title><style>
@font-face {{ font-family: Al; font-weight: 500; src: url({font("alegreya", "alegreya-latin-500-normal.woff2")}); }}
@font-face {{ font-family: Sans; src: url({font("alegreya-sans", "alegreya-sans-latin-400-normal.woff2")}); }}
@font-face {{ font-family: Sans; font-weight: 700; src: url({font("alegreya-sans", "alegreya-sans-latin-700-normal.woff2")}); }}
@page {{ size: 297mm 210mm; margin: 17mm 20mm 17mm; @bottom-center {{ content: counter(page); font: 10pt Sans, sans-serif; color: #a5301d; }} }}
@page bare {{ margin: 0; @bottom-center {{ content: none; }} }}
* {{ box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ margin: 0; font: 14pt/1.42 Sans, sans-serif; color: #211d1b; }}
section {{ break-after: page; }} section:last-child {{ break-after: auto; }}
h1, h2 {{ font: 500 27pt/1.08 Al, serif; margin: 0 0 5mm; }} h3 {{ font: 700 12.5pt/1.3 Sans, sans-serif; color: #a5301d; margin: 0 0 1mm; }}
p {{ margin: 0 0 3mm; }} a {{ color: inherit; text-underline-offset: 0.16em; }} img {{ display: block; }} ol {{ margin: 0 0 4mm; padding-left: 6mm; }} li {{ margin-bottom: 1.8mm; }}
.hanzi {{ font-family: 'Songti TC', 'Noto Serif CJK TC', 'Noto Serif TC', serif; color: #a5301d; }}
.bars {{ display: grid; gap: 1.5mm; }} .bars i {{ height: 2.4mm; background: #211d1b; }} .bars i.broken {{ background: linear-gradient(90deg, #211d1b 42%, #0000 0 58%, #211d1b 0); }}
.bars i.red {{ background: #a5301d; }} .bars i.broken.red {{ background: linear-gradient(90deg, #a5301d 42%, #0000 0 58%, #a5301d 0); }}
section.two {{ display: grid; grid-template-columns: 1fr 1fr; gap: 0 14mm; align-content: start; }} .two h2, .two .all {{ grid-column: 1 / -1; }}
.cover, .plate {{ page: bare; height: 210mm; position: relative; overflow: hidden; }} .cover img, .plate img {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }}
.cover div {{ position: relative; text-align: center; padding-top: 13mm; }} .cover h1 {{ font-size: 60pt; letter-spacing: 0.16em; margin: 0 -0.16em 1mm 0; }} .cover p {{ font: 500 18pt/1.3 Al, serif; }}
.figure {{ display: grid; grid-template-columns: 1fr 1.08fr; gap: 16mm; }} .figure header {{ display: grid; grid-template-columns: 30mm 1fr; gap: 8mm; align-items: center; margin-bottom: 8mm; }} .figure header p {{ margin: 0; }}
.figure header .bars {{ gap: 1.9mm; }} .figure header .bars i {{ height: 3mm; }} .name {{ font-size: 14pt; line-height: 1; }} .name .hanzi {{ font-size: 32pt; line-height: 1; margin-right: 1.5mm; }} .figure h2 {{ font-size: 24pt; margin: 1.5mm 0 1mm; }}
.first {{ font: 500 19pt/1.2 Al, serif; margin-bottom: 2.5mm; }} .figure h3 {{ margin-top: 5mm; }} .figure > div:last-child h3 {{ margin: 2mm 0 3mm; }}
dl {{ margin: 7mm 0 0; padding-top: 4mm; border-top: 0.25mm solid #cfc4ae; display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; font-size: 12.5pt; line-height: 1.3; }} dt {{ font-weight: 700; color: #a5301d; }} dd {{ margin: 0; }}
.figure ol {{ list-style: none; padding: 0; margin: 0; }} .figure ol {{ font-size: 13pt; }} .figure li {{ margin-bottom: 2.6mm; line-height: 1.32; }} .figure li b {{ display: block; }}
table {{ border-collapse: collapse; }} .odds {{ width: 100%; margin: 0 0 5mm; }} .odds th {{ text-align: left; }} .odds td, .odds th {{ padding: 1.6mm 3mm 1.6mm 0; border-bottom: 0.25mm solid #cfc4ae; }}
.eight {{ list-style: none; padding: 0; margin: 3mm 0 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6mm 8mm; }} .eight li {{ margin: 0; display: grid; grid-template-columns: 11mm 1fr; gap: 3mm; align-items: start; }} .eight li a {{ grid-column: 1 / -1; }} .eight img {{ width: 100%; }} .eight p {{ margin: 0; font-size: 12pt; line-height: 1.25; }} .eight .bars {{ gap: 1.1mm; margin-top: 1.6mm; }} .eight .bars i {{ height: 1.9mm; }}
.finder {{ width: 100%; table-layout: fixed; margin: 0; font-size: 10.5pt; }} .finder td, .finder th {{ border: 0.25mm solid #cfc4ae; padding: 1.35mm 0; text-align: center; line-height: 1.15; }} .finder tbody td {{ font: 500 17pt/1 Al, serif; }} .finder a {{ display: block; text-decoration: none; }} .finder small {{ display: block; font: 9pt/1.1 Sans, sans-serif; color: #5f564e; }} .finder .bars {{ width: 9mm; gap: 0.7mm; margin: 0 auto 0.6mm; }} .finder .bars i {{ height: 1.1mm; }}
.pair {{ display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; margin: 1mm 0 4mm; }} .pair img {{ width: 100%; margin-bottom: 3mm; }} .pair .bars {{ width: 24mm; margin-bottom: 2mm; }} .pair p {{ margin: 0; }}
.names {{ list-style: none; padding: 0; margin: 0; columns: 3; column-gap: 9mm; font-size: 12pt; line-height: 1.25; }} .names li {{ margin: 0; break-inside: avoid; }} .names a {{ display: grid; grid-template-columns: 7mm 12.5mm 20mm 1fr 7mm; align-items: baseline; text-decoration: none; padding: 0.5mm 0; border-bottom: 0.2mm solid #e2d9c6; }} .names a :last-child {{ text-align: right; }}
.mine {{ border-top: 0.4mm solid #a5301d; padding-top: 5mm; margin-bottom: 4mm; }} .mine p {{ margin-bottom: 4.6mm; }} .mine u {{ display: inline-block; width: 21mm; height: 1em; border-bottom: 0.25mm solid #211d1b; text-decoration: none; }} .mine u.long {{ width: 180mm; }} .mine u.full {{ width: 100%; }} .mine b {{ display: inline-block; width: 7mm; height: 7mm; border: 0.25mm solid #211d1b; margin-left: 1.4mm; vertical-align: middle; }} .mine b:last-of-type {{ margin-right: 5mm; }}
</style><body>
<section class="cover"><img src="{picture("art/cover.jpg", quality=90)}" alt="An ink landscape: a red sun in the notch between two mountains, a waterfall, a lake with one small boat, and bent pines"><div><h1>HEXON</h1><p>Sixty-four landscapes<br>and what they say</p></div></section>
<section class="two"><h2>Think of a question</h2>
<div><p>This is a book to open by chance. You make a figure of six lines, with coins or with sticks, and look it up. It is one of 64, and each has a landscape and something to say. Then some of the lines change, and turn it into another.</p>
<p>The figures and their order come from the I Ching, a very old Chinese book. The words are HEXON’s own.</p>
<h3>What you need</h3><p>Three coins and something to write with. Or fifty thin sticks and a quiet half hour.</p>
<h3>What to ask</h3><p>Anything you are turning over in your mind. It says more about the shape of the moment you are in than about what will happen on Tuesday, so “What am I not seeing about this job?” goes better than “Will I get it?”</p>
<p>The same book does this by itself at <a href="https://hexon.retroverse.studio/">hexon.retroverse.studio</a>, with all of its words in three voices.</p></div>
<div><h3>Where things are</h3><ol><li><a href="#coins">Throw three coins</a>, page 3, or <a href="#sticks">part the sticks</a>, page 4</li><li><a href="#read">Read the change</a>, page 5</li><li><a href="#halves">The eight halves</a>, page 6</li><li><a href="#find">Find your figure</a>, page 7</li><li><a href="#old">A very old book</a>, page 8</li><li><a href="#names">All the names</a>, page 9</li><li><a href="#f1">The 64 figures</a>, from page 10</li><li><a href="#own">Pages for your own readings</a>, 138 and 139</li></ol>
<h3>To see it as a book</h3><p>Each painting faces its words. On a screen, choose two pages side by side with a cover page. On paper, print both sides, and have the printer turn over on the short edge.</p></div></section>
<section id="coins" class="two"><h2>Throw three coins</h2>
<div><ol><li>Any three coins will do. Decide which side is heads.</li><li>Hold your question in mind, and throw all three.</li><li>Add them up: three for each head, and two for each tail. Write the number down.</li><li>Do that six times. The first throw is the bottom line, and you <b>build from the bottom up</b>.</li></ol>
<h3>Why would a line change?</h3><p>The idea is that anything pushed as far as it goes tips over into its opposite. The longest day of the year is when the days begin to get shorter. Three heads is as solid as a line can be, so it is about to break.</p></div>
<div><table class="odds"><thead><tr><th>Total</th><th>The coins</th><th>The line</th><th>How often</th></tr></thead><tbody><tr><td>6</td><td>Three tails</td><td>Broken, and changing</td><td>1 in 8</td></tr><tr><td>7</td><td>One head, two tails</td><td>Solid</td><td>3 in 8</td></tr><tr><td>8</td><td>Two heads, one tail</td><td>Broken</td><td>3 in 8</td></tr><tr><td>9</td><td>Three heads</td><td>Solid, and changing</td><td>1 in 8</td></tr></tbody></table>
<p>So three coins the same make a line that changes.</p></div></section>
<section id="sticks" class="two"><h2>Or part the sticks</h2>
<div><p>This is the older way. The sticks were stalks of yarrow. Barbecue skewers do very well.</p>
<ol><li>Take fifty, and put one aside. It takes no part in this. You have 49.</li><li>Part them into two heaps, without counting. Take one stick from the heap on the right, and keep it.</li><li>Count off the heap on the left in fours, until four or fewer are left. Keep those. Do the same with the heap on the right. You have now kept 5 or 9.</li><li>Gather up all the ones you have not kept, and do steps 2 and 3 again. This time you keep 4 or 8.</li><li>Do it a third time, and keep 4 or 8 again.</li><li>Count the sticks you have not kept. There are 24, 28, 32 or 36. Divide by four, and you have 6, 7, 8 or 9.</li></ol>
<p>That is one line. Gather up all 49 and make the next, six times in all, <b>from the bottom up</b>.</p></div>
<div><table class="odds"><thead><tr><th>Out of sixteen lines, on average</th><th>Coins</th><th>Sticks</th></tr></thead><tbody><tr><td>6: broken, and changing</td><td>2</td><td>1</td></tr><tr><td>7: solid</td><td>6</td><td>5</td></tr><tr><td>8: broken</td><td>6</td><td>7</td></tr><tr><td>9: solid, and changing</td><td>2</td><td>3</td></tr></tbody></table>
<p>With the sticks, a solid line is three times as likely to change as a broken one. With coins, both change as often.</p></div></section>
<section id="read" class="two"><h2>Read the change</h2>
<div><ol><li>Find your figure in the chart on <a href="#find">page 7</a>. A 7 or a 9 is a solid line, and a 6 or an 8 is a broken one. Read the large words, and what follows. That is how things are now.</li><li>For each 6 and each 9, read what that line says, beside it. Those are the places where it is moving.</li><li>Turn those lines over, solid to broken and broken to solid. Find the new figure, and read “When something is turning into it”.</li></ol>
<p>If nothing is changing, the first figure is the whole answer.</p>
<h3>One reading, all the way through</h3><p>Say the throws come up 8, 7, 7, 7, 6, 7, from the bottom. That is The cooking pot: fire above, wind below. Only the 6 is changing, the fifth line from the bottom, and it says: “{esc(warm[49]["lines"][4])}”</p></div>
<div><div class="pair">{pair}</div><p>That line turns solid. Now heaven is above, and the figure is A chance meeting: “{esc(warm[43]["to"])}”</p>
<p>What that has to do with your question is up to you. That is the part the coins cannot do.</p></div></section>
<section id="halves"><h2>The eight halves</h2><p>The top three lines of a figure are one half, and the bottom three are the other. There are eight halves, and each is something in the world. These are the figures that have the same half twice. In the other 56 the upper half is mostly the sky, or whatever is high up, and the lower half is the ground.</p><ul class="eight">{eight}</ul></section>
<section id="find"><h2>Find your figure</h2><p>Look for your lower three lines down the side, and your upper three along the top. The number where they meet is your figure.</p><table class="finder"><thead><tr><td>Below ↓<br>Above →</td>{head}</tr></thead><tbody>{finder}</tbody></table></section>
<section id="old" class="two"><h2>A very old book</h2>
<div><p>The I Ching (say “ee ching”) is the Book of Changes. It is Chinese, and its oldest part was put together somewhere between 3,000 and 2,300 years ago. Scholars do not agree on the date. It belongs to the people who wrote it, kept it and read it for all that time, and people still use it.</p>
<p>A solid line is <i>yang</i>: active, bright, firm. A broken line is <i>yin</i>: resting, dark, yielding. Neither one is the good one. Six lines, each of two kinds, make 64 figures. In English they are called hexagrams, which is where HEXON gets its name.</p>
<p>The sticks came first. Coins have been in wide use for more than a thousand years.</p>
<p>Around 1700 Joachim Bouvet, a French priest in China, sent a chart of all 64 figures to Gottfried Leibniz, who had been working out how to count with only 0 and 1. Leibniz saw his own numbers in it. Computers count that way now, and a figure is six of their bits.</p></div>
<div><h3>The words here</h3><p>They are new, and they are not a translation. The main ones are warm: somebody kind, who has read the old book. Beside them are two short ones from HEXON on the Atari 2600, one funny and one serious. The serious words were compared, line by line, with <i>The Yî King</i>, translated by James Legge, Oxford, 1882. The funny ones tease you, and leave the book alone.</p>
<p>The Chinese names are in the traditional characters, with their sounds in our letters and without the marks for the tones.</p>
<p>It is all for fun. There is no scientific evidence that it tells anybody anything, and nothing here predicts anything.</p></div></section>
<section id="names"><h2>All the names</h2><ol class="names">{names}</ol></section>
{"".join(figure(f, w) for f, w in zip(FIGS, warm))}
<section id="own"><h2>Your own readings</h2>{form}</section>
<section>{form}</section>
<section class="two"><h2>About this book</h2>
<div><p>HEXON is made by RetroVerse Studios with the help of generative AI models, under the direction of Michael Borck. The models wrote the words and the program that lays out these pages, and painted the pictures. Michael asked for an I Ching machine and for this book of it, and chose the look of ink from three. The full account is at <a href="https://github.com/retroverse-studios/hexon/blob/main/AI-USE.md">github.com/retroverse-studios/hexon</a>.</p>
<p>Other people’s programs for the I Ching came first, on the Apple, the Atari home computers, the Timex Sinclair and Unix, and more of them on the web. <a href="https://github.com/retroverse-studios/hexon#earlier-work">We have a list of them</a>.</p></div>
<div><p>Mistakes may remain. If you find one, please <a href="https://github.com/retroverse-studios/hexon/issues">open an issue or send a pull request</a>.</p>
<p>HEXON is on the web at <a href="https://hexon.retroverse.studio/">hexon.retroverse.studio</a>, and on the Atari 2600, with a booklet of its own, at <a href="https://hexon-2600.retroverse.studio/">hexon-2600.retroverse.studio</a>. It is one of <a href="https://fortune.retroverse.studio/">the Fortune Machines</a>.</p>
<p>This book is under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>. You may print it, share it and change it, if you say where it came from, share it the same way and do not sell it.</p></div></section>
</body></html>"""


def plain(t):
    return re.sub(r"\s+", "", html.unescape(re.sub("<[^>]+>", "", t)))


def pdf(text, out, pages):
    with tempfile.TemporaryDirectory() as tmp:
        src, new = os.path.join(tmp, "b.html"), os.path.join(tmp, "b.pdf")
        open(src, "w", encoding="utf8").write(text)
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", f"--user-data-dir={tmp}/p", "--no-pdf-header-footer", "--generate-pdf-document-outline", f"--print-to-pdf={new}", "file://" + src], check=True, capture_output=True, timeout=110)
        said = [plain(p) for p in subprocess.run(["pdftotext", new, "-"], capture_output=True, text=True, check=True).stdout.split("\f")[:-1]]
        if len(said) != pages:
            sys.exit(f"{len(said)} pages, not {pages}: something does not fit")
        for f, w in zip(FIGS, long("warm")):
            on = said[PAGE(f["number"]) - 1]
            for t in [f"{f['number']}. {f['name']}", w["to"], *w["lines"], *re.split(r"(?<=[.!?]) ", w["now"]), stop(f["says"]["funny"]["now"]), stop(f["says"]["serious"]["now"])]:
                if plain(esc(t)) not in on:
                    sys.exit(f"Not on the page of figure {f['number']}: {t}")
        book = PdfWriter(clone_from=PdfReader(new))
        book.page_layout = "/TwoPageRight"          # opens as a book: the cover, and then two pages at a time
        book.write(out)
    print(f"{os.path.relpath(out, ROOT)}: {pages} pages, {os.path.getsize(out) / 1e6:.1f} MB")


if __name__ == "__main__":
    pdf(page(), OUT, 140)
