# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.69.1", "brotli==1.2.0"]
# ///
"""Build Type of Joy Bangla. Run with uv run type-of-joy/bangla_build.py."""
import json
import subprocess
from pathlib import Path

from fontTools.designspaceLib import DesignSpaceDocument
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuMultiPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import newTable
from fontTools.otlLib.builder import buildStatTable
from fontTools.varLib import build

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / ".context/type-of-joy/fonts"
FAMILY = "Type of Joy Bangla"
VERSION = "0.100"
INSTANCES = {300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold",
             700: "Bold", 800: "ExtraBold", 900: "Black"}
MARKS = {"top": ["candrabindu"], "reph": ["reph"],
         "bottom": ["uMatra", "uuMatra", "riMatra", "rriMatra", "liMatra", "lliMatra", "hasanta", "nukta"],
         "phala": ["raPhala", "baPhala"]}


def load():
    js = """import {drawBangla, UNICODE, SEQUENCE, MASTERS, HALF, STACK, LIGATURES} from './bangla.mjs';
    console.log(JSON.stringify({UNICODE, SEQUENCE, MASTERS, HALF, STACK, LIGATURES,
      masters: MASTERS.map(w => drawBangla(w).glyphs)}))"""
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=HERE))


LATIN = [chr(c) for c in range(0x21, 0x7F)] + list("–—‘’“”•…−")


def latin(weights, taken):
    """Type of Joy Text: every encoded Latin glyph, flattened, with its kerning."""
    from fontTools.agl import UV2AGL, AGL2UV
    js = f"""import {{draw, unicodes}} from './toj.mjs';
    console.log(JSON.stringify({{unicodes, masters: {weights}.map(w => {{ const d = draw('Text', w); return {{glyphs: d.glyphs, kerning: d.kerning}}; }})}}))"""
    data = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js], cwd=HERE))
    masters = data["masters"]
    source = {ord(c): UV2AGL[ord(c)] for c in LATIN}
    source.update({code: name for name, code in data["unicodes"].items() if name in masters[0]["glyphs"]})
    source = {code: name for code, name in source.items() if code not in taken}
    final = {name: name if name in AGL2UV else f"uni{code:04X}" for code, name in source.items()}
    keep = set(final)

    def flat(glyphs, name, dx=0, dy=0):
        g = glyphs[name]
        if g.get("parts"):
            return [c for part, px, py in g["parts"] for c in flat(glyphs, part, dx + px, dy + py)]
        move = lambda p: [p[0] + dx, p[1] + dy]
        return [{"hole": c.get("hole"), "segs": [{k: move(v) for k, v in s.items()} for s in c["segs"]]} for c in g["contours"]]

    shapes = [{final[n]: {"adv": m["glyphs"][n]["adv"], "contours": flat(m["glyphs"], n), "anchors": m["glyphs"][n].get("anchors") or {}} for n in keep} for m in masters]
    marks = sorted(final[n] for n in keep if masters[0]["glyphs"][n].get("mark"))
    groups = {}
    for m in masters:
        for group, members in m["kerning"]["groups"].items():
            groups.setdefault(group, [final[n] for n in members if n in keep])
    side = lambda n: n in keep or bool(groups.get(n))
    pairs = list(dict.fromkeys((l, r) for m in masters for l, r, _ in m["kerning"]["pairs"] if side(l) and side(r)))
    pairs.sort(key=lambda pair: sum(n.startswith("public.") for n in pair))  # single letters before groups
    kerns = []
    for m in masters:
        values = {(l, r): v for l, r, v in m["kerning"]["pairs"]}
        kerns.append([(final.get(l, l), final.get(r, r), round(values.get((l, r), 0))) for l, r in pairs])
    names = {code: final[name] for code, name in source.items()}
    return names, shapes, marks, groups, kerns, [m["glyphs"]["space"]["adv"] for m in masters]


def latin_marks_feature(shapes, marks, circle=None):
    """Combining accents sit on the anchors of the Latin letters."""
    lines, used = [], []
    for m in marks:
        for name, (x, y) in shapes[m]["anchors"].items():
            if name.startswith("_"):
                lines.append(f"markClass {m} <anchor {round(x)} {round(y)}> @L{name};")
                used.append(name[1:])
    body = []
    for n in sorted(shapes):
        if n in marks:
            continue
        for name, (x, y) in shapes[n]["anchors"].items():
            if name in used:
                body.append(f"  pos base {n} <anchor {round(x)} {round(y)}> mark @L_{name};")
    if circle and "o" in shapes:  # the dotted circle carries accents like an o
        shift = (circle[1] - shapes["o"]["adv"]) / 2
        for name, (x, y) in shapes["o"]["anchors"].items():
            if name in used:
                body.append(f"  pos base {circle[0]} <anchor {round(x + shift)} {round(y)}> mark @L_{name};")
    if not lines or not body:
        return ""
    return "\n".join(lines + ["feature mark {"] + body + ["} mark;"])


def kern_feature(groups, pairs):
    cls = lambda n: "@" + n.replace("public.", "").replace(".", "_") if n.startswith("public.") else n
    used = {n for l, r, _ in pairs for n in (l, r) if n.startswith("public.")}
    lines = [f"{cls(n)} = [{' '.join(groups[n])}];" for n in groups if n in used]
    lines.append("feature kern {")
    lines += [f"  pos {cls(l)} {cls(r)} {v};" for l, r, v in pairs]
    lines.append("} kern;")
    return "\n".join(lines)


def production(data):
    """Friendly drawing names to names a font can ship with."""
    names = {name: f"uni{code:04X}" for name, code in data["UNICODE"].items()}
    for name, (codes, feature) in data["SEQUENCE"].items():
        names[name] = "_".join(f"uni{c:04X}" for c in codes) + ("." + feature if feature else "")
    hasanta = f"uni{data['UNICODE']['hasanta']:04X}"
    for name in data["masters"][0]:
        if name in names:
            continue
        if "_" in name:  # a conjunct: first, hasanta, second
            first, second = data["LIGATURES"].get(name) or name.split("_")
            names[name] = "_".join([names[first], hasanta, names[second]])
        else:
            stem, _, suffix = name.partition(".")
            names[name] = names[stem] + "." + suffix
    return names


def outlines(sources):
    pens = [TTGlyphPen(None) for _ in sources]
    pen = Cu2QuMultiPen(pens, max_err=.6, reverse_direction=True)
    for contours in zip(*(s["contours"] for s in sources), strict=True):
        paths = [c["segs"] for c in contours]
        pen.moveTo([(tuple(p[0]["a"]),) for p in paths])
        last = len(paths[0]) - 1
        for index, edges in enumerate(zip(*paths, strict=True)):
            if index == last:
                # Return to the exact starting point so every master closes alike.
                if "c1" not in edges[0]:
                    break
                edges = [dict(e, b=p[0]["a"]) for e, p in zip(edges, paths)]
            if "c1" in edges[0]:
                pen.curveTo([tuple(tuple(e[k]) for k in ("c1", "c2", "b")) for e in edges])
            else:
                pen.lineTo([(tuple(e["b"]),) for e in edges])
        pen.closePath()
    for target in pens:
        glyph = target.glyph()
        if glyph.numberOfContours > 1:
            glyph.flags[0] |= 0x40  # OVERLAP_SIMPLE
        yield glyph


def features(source, P, regular, data, extra=(), kern="", latin_marks=()):
    """OpenType layout for one master. Anchors differ by master; rules do not."""
    has = lambda n: n in source
    g = lambda *names: " ".join(P[n] for n in names)
    marks = [m for group in MARKS.values() for m in group if has(m)]
    bases = [n for n in source if n not in marks]
    fea = ["languagesystem DFLT dflt;", "languagesystem latn dflt;", "languagesystem bng2 dflt;", "languagesystem beng dflt;"]
    fea.append(f"table GDEF {{ GlyphClassDef [{g(*bases)} {' '.join(n for n in extra if n not in latin_marks)}], , [{g(*marks)} {' '.join(latin_marks)}], ; }} GDEF;")
    rule = lambda tag, body: fea.append(f"feature {tag} {{ {body} }} {tag};")
    rule("nukt", f"sub {g('dda','nukta')} by {g('rra')}; sub {g('ddha','nukta')} by {g('rha')}; sub {g('ya','nukta')} by {g('yya')};")
    rule("rphf", f"sub {g('ra','hasanta')} by {g('reph')};")
    rule("blwf", f"sub {g('hasanta','ra')} by {g('raPhala')}; sub {g('hasanta','ba')} by {g('baPhala')};")
    rule("half", " ".join(f"sub {g(n,'hasanta')} by {P[n+'.half']};" for n in data["HALF"]))
    rule("pstf", f"sub {g('hasanta','ya')} by {g('yaPhala')};")
    # Conjuncts. The subjoined ra is already a single glyph by this point.
    pairs = dict(data["LIGATURES"])
    drawn = {tuple(pair) for pair in pairs.values()}
    for first, seconds in data["STACK"].items():
        for second in seconds:
            if (first, second) not in drawn:
                pairs[f"{first}_{second}"] = [first, second]
    body = ""
    for name, (first, second) in pairs.items():
        left = P[first + ".half"] if first in data["HALF"] else g(first, "hasanta")
        body += f"sub {g(first)} {g('raPhala')} by {P[name]}; " if second == "ra" else f"sub {left} {g(second)} by {P[name]}; "
    rule("cjct", body)
    # The arch of i and ii is cut for narrow, regular and wide letters.
    spacing = [n for n in bases if source[n]["adv"] > 0 and "Matra" not in n]
    # Width classes come from the Regular so that every master has the same rules.
    narrow = [n for n in spacing if regular[n]["adv"] < 500]
    wide = [n for n in spacing if regular[n]["adv"] > 690]
    body = ""
    for cls, suffix in ((narrow, "narrow"), (wide, "wide")):
        if cls:
            body += f"sub {g('iMatra')}' [{g(*cls)}] by {P['iMatra.'+suffix]}; "
    rule("pres", body)
    body = ""
    for cls, suffix in ((narrow, "narrow"), (wide, "wide")):
        if cls:
            body += f"sub [{g(*cls)}] {g('iiMatra')}' by {P['iiMatra.'+suffix]}; "
    rule("psts", body)
    for tag, groups in (("abvm", ("top", "reph")), ("blwm", ("bottom", "phala"))):
        body = ""
        for group in groups:
            for m in MARKS[group]:
                x, y = source[m]["anchors"]["_" + group]
                body += f"markClass {P[m]} <anchor {round(x)} {round(y)}> @{group};\n"
            for n in bases:
                if group in source[n].get("anchors", {}):
                    x, y = source[n]["anchors"][group]
                    body += f"pos base {P[n]} <anchor {round(x)} {round(y)}> mark @{group};\n"
        rule(tag, body)
    if kern:
        fea.append(kern)
    return "\n".join(fea)


def master(weight, source, shapes, P, cmap, regular, data, advances, extra, kern, space, latin_marks):
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(shapes))
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(shapes)
    metrics = {P[k]: (round(v["adv"]), getattr(shapes[P[k]], "xMin", 0)) for k, v in source.items()}
    for name in shapes:
        metrics.setdefault(name, (500 if name == ".notdef" else 0, 0))
    for name, adv in advances.items():
        metrics[name] = (round(adv), getattr(shapes[name], "xMin", 0))
    metrics["space"] = (round(space), 0)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=950, descent=-450)
    fb.setupNameTable(dict(copyright="Copyright 2026 The Type of Joy Project Authors (https://github.com/joydeeproni/type-of-joy)",
                           licenseDescription="This Font Software is licensed under the SIL Open Font License, Version 1.1. "
                                              "This license is available with a FAQ at: https://openfontlicense.org",
                           licenseInfoURL="https://openfontlicense.org", designer="Joydeep Sengupta", designerURL="https://www.joydeeproni.com",
                           manufacturer="Joydeep Sengupta", vendorURL="https://www.joydeeproni.com",
                           familyName=FAMILY, styleName="Regular", fullName=FAMILY + " Regular",
                           psName=FAMILY.replace(" ", "") + "-Regular",
                           uniqueFontIdentifier=FAMILY + " Proof " + VERSION, version="Version " + VERSION))
    fb.font["head"].fontRevision = float(VERSION)
    fb.setupOS2(version=4, fsSelection=0xC0, fsType=0, achVendID="JOYS", ulCodePageRange1=1, usWeightClass=weight,
                sTypoAscender=950, sTypoDescender=-450, sTypoLineGap=0, usWinAscent=950, usWinDescent=450,
                sxHeight=540, sCapHeight=700)
    fb.setupPost()
    addOpenTypeFeaturesFromString(fb.font, features(source, P, regular, data, extra, kern, latin_marks))
    return fb.font


def make():
    data = load()
    P = production(data)
    weights = data["MASTERS"]
    cmap = {code: P[name] for name, code in data["UNICODE"].items()}
    cmap.update({0x20: "space", 0xA0: "space", 0x200C: "uni200C", 0x200D: "uni200D"})
    def notdef():
        pen = TTGlyphPen(None)
        for left, bottom, right, top in [(60, 0, 440, 700), (395, 45, 105, 655)]:
            pen.moveTo((left, bottom)); pen.lineTo((left, top)); pen.lineTo((right, top)); pen.lineTo((right, bottom)); pen.closePath()
        return pen.glyph()
    empty = lambda: TTGlyphPen(None).glyph()
    masters = [{".notdef": notdef(), "space": empty(), "uni200C": empty(), "uni200D": empty()} for _ in weights]
    for name in data["masters"][0]:
        for shapes, glyph in zip(masters, outlines([m[name] for m in data["masters"]]), strict=True):
            shapes[P[name]] = glyph
    names, lat, latin_marks, groups, kerns, spaces = latin(weights, set(cmap))
    cmap.update(names)
    for name in sorted(lat[0]):
        for shapes, glyph in zip(masters, outlines([m[name] for m in lat]), strict=True):
            shapes[name] = glyph
    doc = DesignSpaceDocument()
    doc.addAxisDescriptor(name="Weight", tag="wght", minimum=300, default=400, maximum=900)
    for i, (w, source, shapes) in enumerate(zip(weights, data["masters"], masters)):
        advances = {n: g["adv"] for n, g in lat[i].items()}
        doc.addSourceDescriptor(name=str(w), location={"Weight": w}, font=master(
            w, source, shapes, P, cmap, data["masters"][1], data, advances, sorted(lat[i]), latin_marks_feature(lat[i], latin_marks, (P["dottedcircle"], source["dottedcircle"]["adv"])) + "\n" + kern_feature(groups, kerns[i]), spaces[i], latin_marks))
    values = []
    for w, name in INSTANCES.items():
        doc.addInstanceDescriptor(familyName=FAMILY, styleName=name, location={"Weight": w},
                                  postScriptFontName=FAMILY.replace(" ", "") + "-" + name)
        value = dict(value=w, name=name)
        if w == 400:
            value.update(flags=2, linkedValue=700)
        values.append(value)
    font, _, _ = build(doc)
    buildStatTable(font, [dict(tag="wght", name="Weight", values=values)])
    font["gasp"] = newTable("gasp")
    font["gasp"].gaspRange = {65535: 0x0F}
    OUT.mkdir(exist_ok=True, parents=True)
    for ext in ("ttf", "woff2"):
        path = OUT / (FAMILY.replace(" ", "") + "." + ext)
        font.flavor = None if ext == "ttf" else ext
        font.save(path)
        print(path)


if __name__ == "__main__":
    make()
