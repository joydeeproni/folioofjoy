# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.69.1", "brotli==1.2.0", "ufo2ft==3.11.0", "ufoLib2==0.19.1", "uharfbuzz==0.57.0"]
# ///
"""Build Type of Joy. Run with uv run type-of-joy/build.py.

The drawings in toj.mjs become UFO masters, and ufo2ft compiles them.
  (no flag)   proof builds of Text, Display, Mono and Chunky
  --sources   also write the UFO masters and designspaces to sources/
  --check     compare the proofs with the 0.970 baseline, if one is saved
  --release   build the release fonts from sources/ with gftools and compare them with the proofs
  --first, --studies, --chunky   the earlier study families
"""
import argparse
import json
import subprocess
from pathlib import Path
from string import ascii_letters

import ufo2ft
import ufoLib2
from fontTools.agl import AGL2UV, UV2AGL
from fontTools.designspaceLib import AxisLabelDescriptor, DesignSpaceDocument
from fontTools.pens.boundsPen import ControlBoundsPen
from fontTools.ttLib import TTFont, newTable
from fontTools.varLib.instancer import instantiateVariableFont
from ufoLib2.objects import Component

HERE = Path(__file__).resolve().parent
# Inside the portfolio repository the outputs go to its scratch folder; anywhere else, to build/.
ROOT = HERE.parent / ".context/type-of-joy" if (HERE.parent / ".context").is_dir() else HERE / "build"
OUT = ROOT / "proof"
RELEASED = ROOT / "release"
GFTOOLS = "gftools==0.10.11"
STUDIES = ROOT / "fonts"
BASELINE = ROOT / "baseline"
SOURCES = HERE / "sources"
RELEASE = ["Text", "Display", "Mono", "Chunky"]
REVISED = {"Text", "Display", "Mono"}
VERSION = (1, 0)
INSTANCES = {300:"Light", 400:"Regular", 500:"Medium", 600:"SemiBold",
             700:"Bold", 800:"ExtraBold", 900:"Black"}
COPYRIGHT = "Copyright 2026 The Type of Joy Project Authors (https://github.com/joydeeproni/type-of-joy)"
DESIGNER = "Joydeep Sengupta"
DESIGNER_URL = "https://www.joydeeproni.com"
LICENSE = ("This Font Software is licensed under the SIL Open Font License, Version 1.1. "
           "This license is available with a FAQ at: https://openfontlicense.org")
LICENSE_URL = "https://openfontlicense.org"
ASCENT, DESCENT = 900, -300
CMAP = {code: UV2AGL[code] for code in range(32, 127)}
CMAP.update({ord(c):UV2AGL[ord(c)] for c in "–—‘’“”•…−"})
CMAP[0xA0] = "space"
# Source names follow the Google Fonts glyph sets. These are the names in the font files.
PRODUCTION = {
    "idotless":"dotlessi", "jdotless":"uni0237", "idotaccent":"i.loclTRK", "euro":"Euro",
    "guillemetleft":"guillemotleft", "guillemetright":"guillemotright",
    "circumflexcomb":"uni0302", "macroncomb":"uni0304", "brevecomb":"uni0306",
    "dotaccentcomb":"uni0307", "dieresiscomb":"uni0308", "ringcomb":"uni030A",
    "hungarumlautcomb":"uni030B", "caroncomb":"uni030C", "commaturnedabovecomb":"uni0312",
    "commaaccentcomb":"uni0326", "cedillacomb":"uni0327", "ogonekcomb":"uni0328",
    "Germandbls":"uni1E9E", "Scommaaccent":"uni0218", "scommaaccent":"uni0219",
    "Tcommaaccent":"uni021A", "tcommaaccent":"uni021B",
}
# One stylistic rule per line: tag, menu name, then pairs of glyphs.
ALTERNATES = [
    ("ss01", "Alternate a", "a a.alt"),
    ("ss02", "Angled r", "r r.angle"),
    ("ss03", "Rounded r", "r r.round"),
    ("ss04", "Step j", "j j.step"),
    ("ss05", "Shelf J and j", "J J.shelf j j.shelf"),
    ("ss06", "Dot J and j", "J J.dot j j.dot"),
    ("ss08", "Sweep j", "j j.sweep"),
    ("ss09", "Hook j", "j j.hook"),
    ("ss10", "Original J", "J J.original"),
    # Bridge is now the default. Keep ss12 selecting it in existing layouts.
    ("ss12", "Bridge a", "a.original a"),
    ("cv01", None, "a a.original"),
    ("ss11", "Loop a", "a a.loop"),
    ("ss13", "Cut a", "a a.cut"),
    ("ss14", "Tangent a", "a a.tangent"),
    ("ss15", "Bend r", "r r.bend"),
    ("ss16", "Ramp r", "r r.ramp"),
    ("ss17", "Drop r", "r r.drop"),
    ("ss18", "Sweep r", "r r.sweep"),
    ("ss19", "Flat r", "r r.flat"),
    ("ss20", "Plain j", "j j.plain"),
    ("cv02", None, "f f.slab"),
    ("cv03", None, "y y.curve"),
    ("cv04", None, "zero zero.plain"),
    ("cv05", None, "seven seven.plain"),
    ("cv06", None, "zero zero.dot"),
    ("cv07", None, "seven seven.tip"),
    ("cv09", None, "ampersand ampersand.curved"),
    ("cv08", None, "ampersand ampersand.straight"),
]


def draw(style, weights):
    js = f"""import {{draw, unicodes}} from './toj.mjs';
    console.log(JSON.stringify({{unicodes, masters: {weights}.map(w=>draw('{style}',w))}}))"""
    return json.loads(subprocess.check_output(
        ["node","--input-type=module","-e",js],cwd=HERE))


def learn(unicodes):
    """Encoded glyphs outside the Adobe list take a uniXXXX name in the font files."""
    for name, code in unicodes.items():
        if name not in PRODUCTION and AGL2UV.get(name) != code:
            PRODUCTION[name] = f"uni{code:04X}"


def production(name):
    base, dot, suffix = name.partition(".")
    return PRODUCTION.get(name) or PRODUCTION.get(base, base) + dot + suffix


def accented(glyphs):
    """Map each accented glyph to its base glyph and the rest of its name."""
    result = {}
    for name, glyph in glyphs.items():
        parts = glyph.get("parts")
        if parts and len(parts) == 2 and parts[1][0].split(".")[0].endswith("comb"):
            stem = name.split(".")[0]
            root = stem[0]
            result[name] = (root, stem[1:])
    return result


def features(glyphs, kerned):
    """Feature code shared by every master of a family."""
    has = glyphs.__contains__
    marks = accented(glyphs)
    lines = []
    release = has("acutecomb")
    if release:
        lines += ["languagesystem DFLT dflt;", "languagesystem latn dflt;"]
        lines += [f"languagesystem latn {tag};" for tag in ("CAT","ROM","MOL","TRK","AZE","CRT","KAZ","TAT")]
        top = [n for n in glyphs if n.endswith("comb") and "_top" in glyphs[n]["anchors"]]
        tall = [n for n, g in glyphs.items() if g.get("tall")]
        lines += [
            "@Top = [" + " ".join(top) + "];",
            "@TopCase = [" + " ".join(n + ".case" for n in top) + "];",
            "@Tall = [" + " ".join(tall) + "];",
            "@Below = [cedillacomb commaaccentcomb ogonekcomb];",
            "feature ccmp {",
            "  lookup Dotless {",
            "    sub [i j iogonek]' @Top by [idotless jdotless iogonek.dotless];",
            "    sub [i j]' @Below @Top by [idotless jdotless];",
            "  } Dotless;",
            "  lookup CaseMarks { sub @Tall @Top' by @TopCase; sub @TopCase @Top' by @TopCase; } CaseMarks;",
            "} ccmp;",
            "feature locl {",
            "  script latn;",
            "  language CAT;",
            "  sub l periodcentered' l by periodcentered.loclCAT;",
            "  sub L periodcentered' L by periodcentered.loclCAT.case;",
        ]
        for tag in ("ROM", "MOL"):
            lines += [f"  language {tag};", "  sub Scedilla by Scommaaccent;", "  sub scedilla by scommaaccent;"]
        for tag in ("TRK", "AZE", "CRT", "KAZ", "TAT"):
            lines += [f"  language {tag};", "  sub i by idotaccent;"]
        lines += ["} locl;"]
    for tag, label, rule in ALTERNATES:
        names = rule.split()
        pairs = [(a, b) for a, b in zip(names[::2], names[1::2]) if has(a) and has(b)]
        if not pairs:
            continue
        # Accented letters follow their base letter into every alternate.
        for a, b in list(pairs):
            for name, (root, accent) in marks.items():
                if "." in name:
                    continue
                source = root + accent + a[1:]
                target = root + accent + b[1:]
                if root == a[0] and has(source) and has(target) and source != target:
                    pairs.append((source, target))
        pairs = list(dict.fromkeys(pairs))
        naming = f'featureNames {{ name "{label}"; }}; ' if label else ""
        body = " ".join(f"sub {a} by {b};" for a, b in pairs)
        lines.append(f"feature {tag} {{ {naming}{body} }} {tag};")
    return "\n".join(lines) + "\n"


def kerning(source):
    """Groups and pairs come from the drawing code, including the spacing of accents."""
    plan = source["kerning"]
    return plan["groups"], {(left, right): value for left, right, value in plan["pairs"]}


def point(pair):
    """Keep the drawn value exactly. Rounding here would change a few final outlines."""
    return tuple(int(v) if v == int(v) else v for v in pair)


def master(family, style, weight, source, unicodes, release, limits, overlaps):
    font = ufoLib2.Font()
    info = font.info
    glyphs = source["glyphs"]
    mono = style == "Mono"
    name = INSTANCES.get(weight, str(weight))
    version = VERSION if release else (0, {"Text":970, "Display":960}.get(style, 950))
    info.familyName = family
    info.styleName = name
    info.styleMapFamilyName = family if weight in (400, 700) else f"{family} {name}"
    info.styleMapStyleName = "bold" if weight == 700 else "regular"
    info.unitsPerEm = 1000
    info.versionMajor, info.versionMinor = version
    info.openTypeNameVersion = f"Version {version[0]}.{version[1]:03d}"
    info.ascender, info.descender = ASCENT, DESCENT
    info.xHeight = round(max(y for c in glyphs["x"]["contours"] for s in c["segs"] for y in (s["a"][1], s["b"][1])))
    info.capHeight = 700
    info.italicAngle = 0
    info.openTypeHheaAscender = info.openTypeOS2TypoAscender = ASCENT
    info.openTypeHheaDescender = info.openTypeOS2TypoDescender = DESCENT
    info.openTypeHheaLineGap = info.openTypeOS2TypoLineGap = 0
    info.openTypeOS2WinAscent, info.openTypeOS2WinDescent = limits
    info.openTypeOS2WeightClass = weight
    info.openTypeOS2WidthClass = 5
    info.openTypeOS2Selection = [7, 8] if release else [7]
    info.openTypeOS2Type = []
    info.openTypeOS2VendorID = "JOYS"
    info.postscriptUnderlinePosition = -116
    info.postscriptUnderlineThickness = 60
    info.postscriptIsFixedPitch = mono
    info.openTypeGaspRangeRecords = [dict(rangeMaxPPEM=65535, rangeGaspBehavior=[0, 1, 2, 3])]
    if mono:
        info.openTypeOS2Panose = [2, 0, 5, 9, 0, 0, 0, 0, 0, 0]
    if release:
        info.copyright = COPYRIGHT
        info.openTypeNameDesigner = info.openTypeNameManufacturer = DESIGNER
        info.openTypeNameDesignerURL = info.openTypeNameManufacturerURL = DESIGNER_URL
        info.openTypeNameLicense = LICENSE
        info.openTypeNameLicenseURL = LICENSE_URL

    encoding = {}
    for code, glyph in CMAP.items():
        if code != 0xA0 or "nbspace" not in glyphs:
            encoding.setdefault(glyph, []).append(code)
    for glyph, code in unicodes.items():
        if glyph in glyphs:
            encoding.setdefault(glyph, []).append(code)

    missing = font.newGlyph(".notdef")
    missing.width = 620 if mono else 500
    pen = missing.getPen()
    for left, bottom, right, top in [(440,0,60,700),(105,45,395,655)]:
        pen.moveTo((left,bottom))
        pen.lineTo((left,top))
        pen.lineTo((right,top))
        pen.lineTo((right,bottom))
        pen.closePath()
    categories = {}
    for glyph_name, data in glyphs.items():
        glyph = font.newGlyph(glyph_name)
        glyph.width = round(data["adv"])
        glyph.unicodes = encoding.get(glyph_name, [])
        parts = data.get("parts")
        if parts:
            for base, dx, dy in parts:
                glyph.components.append(Component(base, (1, 0, 0, 1, round(dx), round(dy))))
        else:
            pen = glyph.getPen()
            for contour in data["contours"]:
                segs = contour["segs"]
                pen.moveTo(point(segs[0]["a"]))
                for edge in segs:
                    if "c1" in edge:
                        pen.curveTo(point(edge["c1"]), point(edge["c2"]), point(edge["b"]))
                    else:
                        pen.lineTo(point(edge["b"]))
                pen.closePath()
        if glyph_name in overlaps:
            glyph.lib["public.truetype.overlap"] = True
        for anchor, (x, y) in data.get("anchors", {}).items():
            glyph.appendAnchor(dict(name=anchor, x=round(x), y=round(y)))
        if data.get("mark"):
            categories[glyph_name] = "mark"
        elif release and data["contours"]:
            categories[glyph_name] = "base"
    font.lib["public.glyphOrder"] = [".notdef", *glyphs]
    if release:
        font.lib["public.openTypeCategories"] = categories
        font.lib["public.postscriptNames"] = {n: production(n) for n in glyphs if production(n) != n}
        font.lib["public.openTypeMeta"] = {"dlng": ["Latn"], "slng": ["Latn"]}
    groups, pairs = kerning(source)
    font.groups.update(groups)
    font.kerning.update(pairs)
    font.features.text = features(glyphs, bool(pairs))
    return font


def bounds(sources):
    top, bottom = ASCENT, DESCENT
    for source in sources:
        for glyph in source["glyphs"].values():
            for contour in glyph["contours"]:
                for edge in contour["segs"]:
                    for point in edge.values():
                        top, bottom = max(top, point[1]), min(bottom, point[1])
    return round(top + .5), round(-bottom + .5)


def designspace(style):
    family = "Type of Joy " + style
    release = style in RELEASE
    weights = [300,400,500,600,700,800,900] if style in REVISED else [300,400,650,900]
    data = draw(style, weights)
    sources = data["masters"]
    learn(data["unicodes"])
    limits = bounds(sources)
    if release:
        overlaps = {n for source in sources for n, g in source["glyphs"].items() if g.get("overlap")}
    else:
        overlaps = {n for n, g in sources[0]["glyphs"].items() if len(g["contours"]) > 1}
    doc = DesignSpaceDocument()
    labels = [AxisLabelDescriptor(name=name, userValue=w, elidable=w == 400,
                                  linkedUserValue=700 if w == 400 else None)
              for w, name in INSTANCES.items()]
    doc.addAxisDescriptor(name="Weight", tag="wght", minimum=300, default=400, maximum=900,
                          axisLabels=labels)
    stem = family.replace(" ", "")
    for w, source in zip(weights, sources):
        font = master(family, style, w, source, data["unicodes"], release, limits, overlaps)
        doc.addSourceDescriptor(name=f"{family} {w}", location={"Weight":w}, font=font,
                                familyName=family, styleName=font.info.styleName,
                                filename=f"{stem}-{w}.ufo")
    for w, name in INSTANCES.items():
        doc.addInstanceDescriptor(familyName=family, styleName=name, location={"Weight":w},
                                  postScriptFontName=f"{stem}-{name}",
                                  styleMapFamilyName=family if w in (400, 700) else f"{family} {name}",
                                  styleMapStyleName="bold" if w == 700 else "regular")
    return doc, sources, weights


def compile_font(doc):
    font = ufo2ft.compileVariableTTF(doc, cubicConversionError=.0006, reverseDirection=True,
                                     optimizeGvar=True)
    # Unhinted outlines: ask for smart dropout control at every size.
    font["prep"] = newTable("prep")
    from fontTools.ttLib.tables import ttProgram
    font["prep"].program = ttProgram.Program()
    font["prep"].program.fromBytecode(b"\xb8\x01\xff\x85\xb0\x04\x8d")
    return font


def verify(style, path, sources, weights):
    check = TTFont(path)
    cmap = check.getBestCmap()
    order = check.getGlyphOrder()
    assert all(cmap[code] == production(name) for code, name in CMAP.items() if code != 0xA0)
    assert cmap[0xA0] in ("space", "uni00A0")
    drawn = {production(n): g for n, g in sources[0]["glyphs"].items() if g["contours"]}
    assert set(order) >= set(drawn)
    # A named weight alone does not guarantee a distinct master.
    if style in REVISED:
        axis = check["fvar"].axes[0]
        for name in ("B","a","e","m","four"):
            peaks = {round(axis.defaultValue + variation.axes["wght"][1] *
                           (axis.maxValue - axis.defaultValue))
                     for variation in check["gvar"].variations[name]}
            assert {600,700,800,900} <= peaks, (style, name, peaks)
    for w in sorted(set(weights + [535, 650, 750, 850])):
        instance = instantiateVariableFont(TTFont(path), {"wght":w})
        if style == "Mono":
            assert instance["post"].isFixedPitch
            assert {advance for advance, _ in instance["hmtx"].metrics.values()} == {620}
        glyf = instance["glyf"]
        for name in drawn:
            shape = glyf[name]
            shape.recalcBounds(glyf)
            assert shape.xMax > shape.xMin and shape.yMax > shape.yMin, (style, w, name)
            if not drawn[name].get("mark"):
                assert instance["hmtx"][name][0] > 0, (style, w, name)


def identical(style, path):
    """Every glyph of the 0.970 proof must keep its outline and advance."""
    old_path = BASELINE / f"TypeofJoy{style}.ttf"
    if not old_path.exists():
        return None
    differences = []
    weights = [300,400,500,600,700,800,900] if style in REVISED else [300,400,650,900]
    for w in weights + [350, 450, 550, 650, 750, 850]:
        old = instantiateVariableFont(TTFont(old_path), {"wght":w})
        new = instantiateVariableFont(TTFont(path), {"wght":w})
        for name in old.getGlyphOrder():
            if name == ".notdef":
                continue
            a, b = old["glyf"][name], new["glyf"][name]
            same = old["hmtx"][name] == new["hmtx"][name] and a.numberOfContours == b.numberOfContours
            if same and a.numberOfContours:
                ca, cb = a.getCoordinates(old["glyf"]), b.getCoordinates(new["glyf"])
                same = all(list(x) == list(y) for x, y in zip(ca, cb))
            if not same:
                differences.append((w, name))
    return differences


def shaping(style, path):
    """Spacing, kerning and every alternate must set the 0.970 text as before."""
    import uharfbuzz as hb
    old_path = BASELINE / f"TypeofJoy{style}.ttf"
    chars = [chr(c) for c in range(32, 127)] + list("–—‘’“”•…−")
    texts = ["".join(a + b for b in chars) for a in chars]
    tags = sorted({r.FeatureTag for r in TTFont(old_path)["GSUB"].table.FeatureList.FeatureRecord})
    weights = [300,400,500,600,700,800,900] if style in REVISED else [300,400,650,900]

    def run(file, weight, text, features):
        face = hb.Face(hb.Blob.from_file_path(str(file)))
        font = hb.Font(face)
        font.set_variations({"wght": weight})
        buffer = hb.Buffer()
        buffer.add_str(text)
        buffer.guess_segment_properties()
        hb.shape(font, buffer, features)
        return [(font.glyph_to_string(i.codepoint), p.x_advance, p.x_offset)
                for i, p in zip(buffer.glyph_infos, buffer.glyph_positions)]

    differences = []
    for weight in weights + [450, 750]:
        for text in texts:
            if run(old_path, weight, text, {}) != run(path, weight, text, {}):
                differences.append((weight, text[:2]))
        for tag in tags:
            if tag == "kern":
                continue
            text = "".join(chars)
            if run(old_path, weight, text, {tag: True}) != run(path, weight, text, {tag: True}):
                differences.append((weight, tag))
    return differences


def make(style, write_sources=False, check=False):
    doc, sources, weights = designspace(style)
    release = style in RELEASE
    if write_sources and release:
        SOURCES.mkdir(exist_ok=True)
        for source in doc.sources:
            source.font.save(SOURCES / source.filename, overwrite=True)
            source.path = str(SOURCES / source.filename)
        doc.write(SOURCES / f"TypeofJoy{style}.designspace")
        for source in doc.sources:
            source.path = None
    font = compile_font(doc)
    out = OUT if release else STUDIES
    out.mkdir(exist_ok=True, parents=True)
    stem = ("Type of Joy " + style).replace(" ", "")
    for ext in ("ttf", "woff2"):
        path = out / f"{stem}.{ext}"
        font.flavor = None if ext == "ttf" else ext
        font.save(path)
        verify(style, path, sources, weights)
        print(path)
    if check and release:
        differences = identical(style, out / f"{stem}.ttf")
        if differences is None:
            print(f"{style}: no baseline in {BASELINE}")
        else:
            assert not differences, (style, differences[:12])
            differences = shaping(style, out / f"{stem}.ttf")
            assert not differences, (style, differences[:12])
            print(f"{style}: every 0.970 outline, advance, kerning pair and alternate is unchanged")


def release():
    """Build from the saved sources the way Google Fonts does, then compare with the proofs."""
    RELEASED.mkdir(exist_ok=True, parents=True)
    config = (SOURCES / "config.yaml").read_text()
    config = config.replace('outputDir: "../fonts"', f'outputDir: "{RELEASED / "fonts"}"')
    for style in RELEASE:
        name = f"TypeofJoy{style}.designspace"
        config = config.replace(f"- {name}", f"- {SOURCES / name}")
    (RELEASED / "config.yaml").write_text(config)
    subprocess.run(["uvx", "--from", GFTOOLS, "gftools", "builder", "config.yaml"], cwd=RELEASED, check=True)
    shapes = ["glyf", "gvar", "hmtx", "cmap", "GSUB", "GPOS", "GDEF", "HVAR"]

    def named(font):
        """Axis range and named instances, whatever name records they point to."""
        names, fvar = font["name"], font["fvar"]
        return ([(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in fvar.axes],
                [(i.coordinates, names.getDebugName(i.subfamilyNameID), names.getDebugName(i.postscriptNameID))
                 for i in fvar.instances],
                [(v.Value, names.getDebugName(v.ValueNameID), v.Flags, getattr(v, "LinkedValue", None))
                 for v in font["STAT"].table.AxisValueArray.AxisValue],
                [(tag, getattr(font[tag], field)) for tag, field in [
                    ("hhea", "ascent"), ("hhea", "descent"), ("hhea", "lineGap"), ("OS/2", "sTypoAscender"),
                    ("OS/2", "sTypoDescender"), ("OS/2", "sTypoLineGap"), ("OS/2", "usWinAscent"),
                    ("OS/2", "usWinDescent"), ("OS/2", "fsSelection"), ("OS/2", "usWeightClass")]],
                [str(names.getName(i, 3, 1, 0x409)) for i in (0, 1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 14)])

    for style in RELEASE:
        proof = TTFont(OUT / f"TypeofJoy{style}.ttf")
        built = TTFont(RELEASED / f"fonts/variable/TypeofJoy{style}[wght].ttf")
        assert proof.getGlyphOrder() == built.getGlyphOrder(), style
        differ = [tag for tag in shapes if proof.getTableData(tag) != built.getTableData(tag)]
        other = sorted(tag for tag in set(proof.keys()) | set(built.keys())
                       if tag not in shapes and tag != "GlyphOrder" and
                       (tag not in proof or tag not in built or proof.getTableData(tag) != built.getTableData(tag)))
        assert not differ, (style, differ)
        assert named(proof) == named(built), style
        print(f"{style}: outlines, variations, advances, encoding, layout, names, instances and line metrics "
              f"match the proof. Tables with other bytes: {' '.join(other) or 'none'}")


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--first", action="store_true", help="Rebuild the original proof set")
    parser.add_argument("--studies", action="store_true", help="Build the Circle and Mix studies")
    parser.add_argument("--chunky", action="store_true", help="Build three alternate heavy designs")
    parser.add_argument("--sources", action="store_true", help="Write UFO masters and designspaces")
    parser.add_argument("--check", action="store_true", help="Compare with the saved 0.970 proofs")
    parser.add_argument("--release", action="store_true", help="Build the release fonts from sources/ with gftools")
    parser.add_argument("--only", help="Build one family, such as Text")
    args = parser.parse_args()
    if args.release:
        args.sources = True
    styles = (["Compact","Blend","Round"] if args.first else ["Circle","Mix"] if args.studies
              else ["Chunky A","Chunky B","Chunky C"] if args.chunky else RELEASE)
    for style in styles:
        if not args.only or args.only == style:
            make(style, args.sources, args.check)
    if args.release:
        release()
