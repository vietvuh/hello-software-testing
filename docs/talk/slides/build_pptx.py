#!/usr/bin/env python3
"""Build the PowerPoint deck of the guest talk from the Markdown pages in ../presentation/.

The Markdown pages are the source: edit them, then run this script again.

    pip install python-pptx
    python3 docs/talk/slides/build_pptx.py
"""

import html
import re
from pathlib import Path

from PIL import Image, ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.opc.constants import RELATIONSHIP_TYPE as RT
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

HERE = Path(__file__).resolve().parent
TALK = HERE.parent
REPO = TALK.parent.parent
PAGES = TALK / "presentation"
OUTPUT = HERE / "software-testing-in-industry.pptx"
GITHUB = "https://github.com/vietvuh/hello-software-testing/blob/main/"

NAVY = RGBColor(0x10, 0x23, 0x42)
BLUE = RGBColor(0x1F, 0x6F, 0xEB)
INK = RGBColor(0x1F, 0x29, 0x37)
GREY = RGBColor(0x6B, 0x72, 0x80)
PALE = RGBColor(0xF3, 0xF5, 0xF8)
TINT = RGBColor(0xEA, 0xF2, 0xFE)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

TEXT_FONT, CODE_FONT = "Calibri", "Consolas"
FONT_FILES = {TEXT_FONT: ["calibri.ttf", "DejaVuSans.ttf"], CODE_FONT: ["consola.ttf", "DejaVuSansMono.ttf"]}
FONT_DIRS = [Path("/mnt/c/Windows/Fonts"), Path("C:/Windows/Fonts"), Path("/usr/share/fonts/truetype/dejavu")]

SLIDE_W, SLIDE_H = 13.333, 7.5
BODY_X, BODY_Y, BODY_W, BODY_H = 0.6, 1.45, 12.13, 5.55
BODY_PT, TABLE_PT, CODE_PT, GAP = 19, 15, 14, 0.16


# ---------- Markdown ----------

def read_page(name):
    """Return (title, blocks, notes) of a page, without its navigation footer."""
    text = (PAGES / name).read_text(encoding="utf-8")
    text = re.split(r"\n---\n\n\[", text)[0]
    lines = text.splitlines()
    title = lines[0].lstrip("# ").strip()
    blocks, notes, i = [], [], 1
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
        elif line.lstrip().startswith("```"):
            indent = len(line) - len(line.lstrip())
            code, i = [], i + 1
            while not lines[i].lstrip().startswith("```"):
                code.append(lines[i][indent:])
                i += 1
            blocks.append(("code", code))
            i += 1
        elif line.startswith("<img"):
            src = re.search(r'src="([^"]+)"', line).group(1)
            width = re.search(r'width="(\d+)"', line)
            blocks.append(("image", (src, int(width.group(1)) if width else 800)))
            i += 1
        elif line.startswith("!["):
            blocks.append(("image", (re.search(r"\(([^)]+)\)", line).group(1), 800)))
            i += 1
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", c) for c in cells):
                    rows.append(cells)
                i += 1
            blocks.append(("table", rows))
        elif line.startswith(">"):
            quote = []
            while i < len(lines) and lines[i].startswith(">"):
                quote.append(lines[i].lstrip("> "))
                i += 1
            joined = " ".join(quote)
            if joined.startswith("Speaker note:"):
                notes.append(joined)
            else:
                blocks.append(("quote", joined))
        elif line.startswith("#"):
            blocks.append(("heading", line.lstrip("# ").strip()))
            i += 1
        elif re.match(r"\s*([-*]|\d+\.) ", line):
            items = []
            while i < len(lines):
                match = re.match(r"(\s*)([-*]|\d+\.) (.*)", lines[i])
                if match:
                    marker = "•" if match.group(2) in "-*" else match.group(2)
                    items.append([len(match.group(1)) // 2, marker, match.group(3)])
                elif items and lines[i].startswith("  ") and lines[i].strip() and not lines[i].lstrip().startswith("```"):
                    items[-1][2] += " " + lines[i].strip()
                else:
                    break
                i += 1
            blocks.append(("list", items))
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not re.match(r"(```|<img|!\[|\||>|#|\s*([-*]|\d+\.) )", lines[i]):
                para.append(lines[i].strip())
                i += 1
            blocks.append(("para", " ".join(para)))
    return title, blocks, notes


INLINE = re.compile(r"\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])")


def spans(text, style=None):
    """Split inline Markdown into (text, style) pieces."""
    style = style or {}
    out, pos = [], 0
    for match in INLINE.finditer(text):
        if match.start() > pos:
            out.append((text[pos:match.start()], style))
        bold, code, label, url, italic = match.groups()
        if bold:
            out += spans(bold, {**style, "bold": True})
        elif code:
            out.append((code, {**style, "code": True}))
        elif label:
            out += spans(label, {**style, "link": url})
        else:
            out += spans(italic, {**style, "italic": True})
        pos = match.end()
    if pos < len(text):
        out.append((text[pos:], style))
    return [(piece if s.get("code") else html.unescape(piece), s) for piece, s in out]


def plain(text):
    return "".join(piece for piece, _ in spans(text))


# ---------- Measuring ----------

_fonts = {}


def text_width(text, family, points):
    """Width in inches."""
    if family not in _fonts:
        for directory in FONT_DIRS:
            found = [directory / f for f in FONT_FILES[family] if (directory / f).exists()]
            if found:
                _fonts[family] = ImageFont.truetype(str(found[0]), 100)
                break
        else:
            raise SystemExit(f"No font found to measure {family}")
    return _fonts[family].getlength(text) * points / 100 / 72


def words(text):
    """Return (word, font) pairs of inline Markdown: code spans are wider than prose."""
    return [
        (word, CODE_FONT if style.get("code") else TEXT_FONT)
        for piece, style in spans(text)
        for word in piece.split()
    ]


def wrapped_lines(text, points, width):
    lines, used, space = 1, 0.0, text_width(" ", TEXT_FONT, points)
    for word, family in words(text):
        size = text_width(word, family, points)
        if used and used + space + size > width:
            lines, used = lines + 1, size
        else:
            used += (space if used else 0) + size
    return lines


def one_line_width(text, points):
    space = text_width(" ", TEXT_FONT, points)
    return sum(text_width(word, family, points) + space for word, family in words(text))


def line_height(points):
    return points * 1.22 / 72


def column_widths(rows, width, points):
    """Share the width by content, never narrower than the longest word of a column."""
    count = len(rows[0])
    need, floor = [], []
    for c in range(count):
        cells = [r[c] for r in rows]
        need.append(max(one_line_width(t, points) for t in cells) + 0.25)
        floor.append(max((text_width(w, f, points) for t in cells for w, f in words(t)), default=0) + 0.3)
    if sum(need) <= width:
        return [n * width / sum(need) for n in need]
    weight = [max(n - f, 0.01) ** 0.75 for n, f in zip(need, floor)]
    spare = max(width - sum(floor), 0)
    result = [f + spare * w / sum(weight) for f, w in zip(floor, weight)]
    return [r * width / sum(result) for r in result]


def code_points(lines, scale, width):
    points = CODE_PT * scale
    widest = max(text_width(line, CODE_FONT, points) for line in lines) or 0.1
    return min(points, points * (width - 0.35) * 0.95 / widest)  # 5% slack


def image_size(src, html_width, width, scale):
    path = (PAGES / src).resolve()
    if path.suffix == ".svg":
        path = path.with_suffix(".png")
    with Image.open(path) as image:
        ratio = image.height / image.width
    w = min(width, html_width / 80 * max(scale, 0.9))
    h = min(w * ratio, 4.3 * scale)
    return path, h / ratio, h


def height_of(block, width, scale):
    kind, data = block
    body = BODY_PT * scale
    if kind in ("para", "heading"):
        points = body * (1.15 if kind == "heading" else 1)
        return wrapped_lines((data), points, width - 0.2) * line_height(points) + 0.08
    if kind == "quote":
        return wrapped_lines((data), body * 0.9, width - 0.45) * line_height(body * 0.9) + 0.16
    if kind == "list":
        total = 0
        for level, _, text in data:
            total += wrapped_lines((text), body, width - 0.55 - level * 0.4) * line_height(body) + 0.05
        return total + 0.05
    if kind == "code":
        points = code_points(data, scale, width)
        return len(data) * points * 1.18 / 72 + 0.24
    if kind == "table":
        points = TABLE_PT * scale
        widths = column_widths(data, width, points)
        return sum(
            max(wrapped_lines((cell), points, widths[c] - 0.2) for c, cell in enumerate(row))
            * line_height(points) + 0.12
            for row in data
        )
    if kind == "image":
        return image_size(data[0], data[1], width, scale)[2]
    raise ValueError(kind)


def total_height(blocks, width, scale):
    return sum(height_of(b, width, scale) for b in blocks) + GAP * max(len(blocks) - 1, 0)


def best_scale(blocks, width):
    for step in range(115, 54, -5):
        if total_height(blocks, width, step / 100) <= BODY_H:
            return step / 100
    return None


def readability(columns, scale):
    """The scale, lowered when a code block has to shrink further to avoid wrapping."""
    ratios = [
        code_points(data, scale, width) / (CODE_PT * scale)
        for part, _, width in columns
        for kind, data in part
        if kind == "code"
    ]
    return scale * min(ratios, default=1)


def layout(blocks):
    """One column when it stays readable, otherwise two: returns (score, columns, scale)."""
    scale = best_scale(blocks, BODY_W)
    columns = [(blocks, BODY_X, BODY_W)]
    options = [(readability(columns, scale or 0.55), columns, scale or 0.55)]
    if (scale or 0) < 0.9:
        for cut in range(1, len(blocks)):
            for share in (0.5, 0.42, 0.58):
                left = BODY_W * share - 0.2
                right = BODY_W - left - 0.4
                scales = (best_scale(blocks[:cut], left), best_scale(blocks[cut:], right))
                if all(scales):
                    columns = [(blocks[:cut], BODY_X, left), (blocks[cut:], BODY_X + left + 0.4, right)]
                    # A second column must be clearly better than shrinking one column.
                    options.append((readability(columns, min(scales)) - 0.04, columns, min(scales)))
    return max(options, key=lambda option: option[0])


def paginate(blocks):
    """Split a page over two slides when one slide would be hard to read from a screen."""
    if layout(blocks)[0] >= 0.86 or len(blocks) < 3:
        return [blocks]
    # Never separate a heading, or the sentence introducing a code block or table, from it.
    cuts = [
        c for c in range(2, len(blocks))
        if blocks[c - 1][0] != "heading"
        and not (blocks[c][0] in ("code", "table", "image") and blocks[c - 1][0] == "para")
    ]
    if not cuts:
        return [blocks]
    best = max(cuts, key=lambda c: (
        min(layout(blocks[:c])[0], layout(blocks[c:])[0]),
        -abs(total_height(blocks[:c], BODY_W, 1) - total_height(blocks[c:], BODY_W, 1)),
    ))
    # Only split when it really makes the text bigger.
    gain = min(layout(blocks[:best])[0], layout(blocks[best:])[0]) - layout(blocks)[0]
    return [blocks[:best], blocks[best:]] if gain >= 0.05 else [blocks]


# ---------- Drawing ----------

links = []  # (run, page name): turned into slide jumps once every slide exists


def add_runs(paragraph, text, points, color=INK, bold=False, italic=False):
    for piece, style in spans(text):
        run = paragraph.add_run()
        run.text = piece
        font = run.font
        font.size = Pt(points * (0.92 if style.get("code") else 1))
        font.name = CODE_FONT if style.get("code") else TEXT_FONT
        font.bold = bold or style.get("bold", False)
        font.italic = italic or style.get("italic", False)
        font.color.rgb = color
        url = style.get("link")
        if not url:
            continue
        if url.startswith("http"):
            run.hyperlink.address = url
        else:
            target = (PAGES / url.split("#")[0]).resolve()
            if target.parent == PAGES and target.suffix == ".md":
                links.append((run, target.name))
            else:
                run.hyperlink.address = GITHUB + str(target.relative_to(REPO))
        if color != WHITE:
            font.color.rgb = BLUE


def textbox(slide, x, y, w, h, anchor=MSO_ANCHOR.TOP):
    frame = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)).text_frame
    frame.word_wrap = True
    frame.vertical_anchor = anchor
    frame.margin_left = frame.margin_right = Inches(0.05)
    frame.margin_top = frame.margin_bottom = Inches(0)
    return frame


def rectangle(slide, x, y, w, h, color):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    shape.shadow.inherit = False
    return shape


def bullet(paragraph, level, marker, points):
    """A real PowerPoint bullet with a hanging indent."""
    properties = paragraph._p.get_or_add_pPr()
    indent = Inches(0.3)
    properties.set("marL", str(int(indent + Inches(0.4) * level)))
    properties.set("indent", str(-int(indent)))
    if marker == "•":
        element = properties.makeelement(qn("a:buChar"), {"char": "•"})
    else:
        element = properties.makeelement(
            qn("a:buAutoNum"), {"type": "arabicPeriod", "startAt": marker.rstrip(".")}
        )
    properties.append(element)


def draw(slide, block, x, y, width, scale, color=INK):
    kind, data = block
    body = BODY_PT * scale
    height = height_of(block, width, scale)
    if kind in ("para", "heading"):
        frame = textbox(slide, x, y, width, height)
        heading = kind == "heading"
        add_runs(frame.paragraphs[0], data, body * (1.15 if heading else 1), color, bold=heading)
    elif kind == "quote":
        rectangle(slide, x, y, width, height, TINT)
        rectangle(slide, x, y, 0.07, height, BLUE)
        frame = textbox(slide, x + 0.22, y, width - 0.3, height, MSO_ANCHOR.MIDDLE)
        add_runs(frame.paragraphs[0], data, body * 0.9, INK, italic=True)
    elif kind == "list":
        frame = textbox(slide, x, y, width, height)
        for i, (level, marker, text) in enumerate(data):
            paragraph = frame.paragraphs[0] if i == 0 else frame.add_paragraph()
            paragraph.space_after = Pt(3)
            bullet(paragraph, level, marker, body)
            add_runs(paragraph, text, body, color)
    elif kind == "code":
        points = code_points(data, scale, width)
        box = rectangle(slide, x, y, width, height, PALE)
        frame = box.text_frame
        frame.word_wrap = True
        frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        frame.margin_left = frame.margin_right = Inches(0.15)
        frame.margin_top = frame.margin_bottom = Inches(0.05)
        for i, line in enumerate(data):
            paragraph = frame.paragraphs[0] if i == 0 else frame.add_paragraph()
            paragraph.alignment = PP_ALIGN.LEFT
            paragraph.line_spacing = 1.0
            run = paragraph.add_run()
            run.text = line or " "
            run.font.name, run.font.size, run.font.color.rgb = CODE_FONT, Pt(points), INK
    elif kind == "table":
        draw_table(slide, data, x, y, width, scale)
    elif kind == "image":
        path, w, h = image_size(data[0], data[1], width, scale)
        slide.shapes.add_picture(str(path), Inches(x + (width - w) / 2), Inches(y), Inches(w), Inches(h))
    return height


def draw_table(slide, rows, x, y, width, scale):
    points = TABLE_PT * scale
    widths = column_widths(rows, width, points)
    has_header = any(rows[0])
    if not has_header:
        rows = rows[1:]
    height = height_of(("table", rows), width, scale)
    table = slide.shapes.add_table(
        len(rows), len(rows[0]), Inches(x), Inches(y), Inches(width), Inches(height)
    ).table
    table.first_row = has_header
    table.horz_banding = False
    for c, w in enumerate(widths):
        table.columns[c].width = Inches(w)
    for r, row in enumerate(rows):
        lines = max(wrapped_lines((cell), points, widths[c] - 0.2) for c, cell in enumerate(row))
        table.rows[r].height = Inches(lines * line_height(points) + 0.12)
        for c, text in enumerate(row):
            cell = table.cell(r, c)
            header = has_header and r == 0
            cell.fill.solid()
            cell.fill.fore_color.rgb = NAVY if header else (PALE if r % 2 == 0 else WHITE)
            cell.margin_left = cell.margin_right = Inches(0.08)
            cell.margin_top = cell.margin_bottom = Inches(0.04)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.text_frame.word_wrap = True
            add_runs(cell.text_frame.paragraphs[0], text, points, WHITE if header else INK, bold=header)


class Deck:
    def __init__(self):
        self.presentation = Presentation()
        self.presentation.slide_width = Inches(SLIDE_W)
        self.presentation.slide_height = Inches(SLIDE_H)
        self.by_page = {}

    def new_slide(self, title, label="", background=None):
        layout_ = self.presentation.slide_layouts[5]  # "Title Only": keeps titles in the outline
        slide = self.presentation.slides.add_slide(layout_)
        if background:
            rectangle(slide, 0, 0, SLIDE_W, SLIDE_H, background)
            rectangle(slide, 0, 0, 0.22, SLIDE_H, NAVY)
        shape = slide.shapes.title
        slide.shapes._spTree.append(shape._element)  # keep the title above the background
        shape.left, shape.top = Inches(BODY_X), Inches(0.35)
        shape.width, shape.height = Inches(BODY_W), Inches(0.75)
        frame = shape.text_frame
        frame.word_wrap = True
        frame.vertical_anchor = MSO_ANCHOR.BOTTOM
        frame.margin_left = Inches(0.05)
        frame.text = ""
        points = 32
        while points > 22 and wrapped_lines(title, points, BODY_W - 0.3) > 1:
            points -= 1
        paragraph = frame.paragraphs[0]
        paragraph.alignment = PP_ALIGN.LEFT
        add_runs(paragraph, title, points, NAVY, bold=True)
        rectangle(slide, BODY_X + 0.05, 1.18, 1.1, 0.06, BLUE)
        if label:
            number = textbox(slide, SLIDE_W - 1.6, SLIDE_H - 0.4, 1.0, 0.3)
            number.paragraphs[0].alignment = PP_ALIGN.RIGHT
            add_runs(number.paragraphs[0], label, 11, GREY)
        return slide

    def content(self, title, blocks, label="", notes=()):
        """Add one slide for a page, or two when it is too full. Returns the first one."""
        parts = paginate(blocks)
        first = self.page(title, parts[0], label, notes)
        for part in parts[1:]:
            self.page(f"{title} (continued)", part, label)
        return first

    def page(self, title, blocks, label, notes=()):
        slide = self.new_slide(title, label)
        _, columns, scale = layout(blocks)
        for part, x, width in columns:
            y = BODY_Y
            for block in part:
                y += draw(slide, block, x, y, width, scale) + GAP
            if y - GAP > BODY_Y + BODY_H + 0.05:
                print(f"  too tall: {label} {title}")
        if notes:
            slide.notes_slide.notes_text_frame.text = "\n".join(notes)
        return slide

    def title_slide(self, title, lines):
        slide = self.presentation.slides.add_slide(self.presentation.slide_layouts[5])
        rectangle(slide, 0, 0, SLIDE_W, SLIDE_H, NAVY)
        shape = slide.shapes.title
        slide.shapes._spTree.append(shape._element)
        shape.left, shape.top, shape.width, shape.height = Inches(0.9), Inches(1.8), Inches(11.5), Inches(1.4)
        shape.text_frame.text = ""
        shape.text_frame.paragraphs[0].alignment = PP_ALIGN.LEFT
        add_runs(shape.text_frame.paragraphs[0], title, 48, WHITE, bold=True)
        rectangle(slide, 0.98, 3.4, 1.6, 0.08, BLUE)
        frame = textbox(slide, 0.9, 3.8, 11.5, 2.5)
        for i, line in enumerate(lines):
            paragraph = frame.paragraphs[0] if i == 0 else frame.add_paragraph()
            paragraph.space_after = Pt(8)
            add_runs(paragraph, line, 22, WHITE)
        return slide

    def section(self, name, label):
        title, blocks, _ = read_page(name)
        slide = self.new_slide(title, label, background=TINT)
        intro = [b for b in blocks if b[0] == "para"]
        items = [item for b in blocks if b[0] == "list" for item in b[1]]
        items = [[level, marker, re.sub(r"^(\d\.\d+) ", r"\1  ", text)] for level, marker, text in items]
        y = BODY_Y + 0.1
        for block in intro:
            y += draw(slide, block, BODY_X, y, BODY_W, 1.0) + 0.12
        half = (len(items) + 1) // 2 if len(items) > 7 else len(items)
        for part, x in ((items[:half], BODY_X), (items[half:], BODY_X + BODY_W / 2 + 0.1)):
            if part:
                draw(slide, ("list", part), x, y + 0.2, BODY_W / 2 - 0.1 if len(items) > 7 else BODY_W,
                     0.9)
        self.by_page[name] = slide

    def link_slides(self):
        for run, page in links:
            target = self.by_page.get(page)
            if target is None:
                continue
            part = run.part if hasattr(run, "part") else None
            rel = part.relate_to(target.part, RT.SLIDE)
            properties = run._r.get_or_add_rPr()
            click = properties.makeelement(qn("a:hlinkClick"), {qn("r:id"): rel, "action": "ppaction://hlinksldjump"})
            properties.append(click)


def pages_in_order():
    """Follow the "Next" links from the first page."""
    name, seen = "0_0-why-do-we-test.md", []
    while name and name not in seen:
        seen.append(name)
        match = re.search(r"\[Next →\]\(([^)#]+)\)", (PAGES / name).read_text(encoding="utf-8"))
        name = match.group(1) if match else None
    return seen


def build():
    deck = Deck()
    title, blocks, _ = read_page("README.md")
    about = next(data for kind, data in blocks if kind == "para")
    deck.title_slide(title, [plain(about), "**Vu Hoang Viet**, Solution Architect at Panasonic R&D Center Vietnam"])

    # The speaker: the README part between "Speaker" and "Course map".
    start = blocks.index(("heading", "Speaker")) + 1
    end = blocks.index(("heading", "Course map"))
    speaker = blocks[start:end]
    history = next(i for i, (kind, data) in enumerate(speaker) if kind == "para" and "Employment history" in data)
    photo, about_me = speaker[0], speaker[1:history]
    slide = deck.new_slide("Speaker")
    path, _, _ = image_size(photo[1][0], 800, 3.4, 1.0)
    slide.shapes.add_picture(str(path), Inches(BODY_X), Inches(BODY_Y + 0.1), Inches(3.4))
    y = BODY_Y + 0.1
    for block in about_me:
        y += draw(slide, block, BODY_X + 3.9, y, BODY_W - 3.9, 1.0) + GAP
    deck.content("Employment history", speaker[history + 1:])

    deck.by_page["AGENDA.md"] = deck.content("Agenda", [
        b for b in read_page("AGENDA.md")[1][:3] if not (b[0] == "para" and b[1].startswith("[Home]"))
    ])

    for name in pages_in_order():
        label = re.match(r"(\d)_(\d+)", name)
        if label.group(2) == "0":
            deck.section(name, label.group(1))
        else:
            title, blocks, notes = read_page(name)
            deck.by_page[name] = deck.content(title, blocks, f"{label.group(1)}.{label.group(2)}", notes)

    deck.link_slides()
    deck.presentation.save(OUTPUT)
    print(f"{OUTPUT.relative_to(REPO)}: {len(deck.presentation.slides)} slides")


if __name__ == "__main__":
    build()
