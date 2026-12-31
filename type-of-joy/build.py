# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools==4.69.1", "brotli==1.2.0"]
# ///
"""Build the Type of Joy proof families. Run with uv run build.py."""
import argparse
import json
import subprocess
from pathlib import Path
from string import ascii_letters

from fontTools.agl import UV2AGL
from fontTools.designspaceLib import DesignSpaceDocument
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuMultiPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont, newTable
from fontTools.otlLib.builder import buildStatTable
from fontTools.varLib import build
from fontTools.varLib.instancer import instantiateVariableFont

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / ".context/type-of-joy/fonts"
OUT.mkdir(exist_ok=True, parents=True)
REVISED = {"Text", "Display", "Mono"}
INSTANCES = {300:"Light", 400:"Regular", 500:"Medium", 600:"SemiBold",
             700:"Bold", 800:"ExtraBold", 900:"Black"}
CMAP = {code: UV2AGL[code] for code in range(32, 127)}
CMAP.update({ord(c):UV2AGL[ord(c)] for c in "–—‘’“”•…−"})
CMAP[0xA0] = "space"


def outlines(sources):
    # Approximate all masters together to keep point counts and positions compatible.
    pens = [TTGlyphPen(None) for _ in sources]
    pen = Cu2QuMultiPen(pens, max_err=.6, reverse_direction=True)
    for contours in zip(*(s["contours"] for s in sources), strict=True):
        paths = [c["segs"] for c in contours]
        pen.moveTo([(tuple(p[0]["a"]),) for p in paths])
        for edges in zip(*paths, strict=True):
            if "c1" in edges[0]:
                pen.curveTo([tuple(tuple(e[k]) for k in ("c1","c2","b")) for e in edges])
            else:
                pen.lineTo([(tuple(e["b"]),) for e in edges])
        pen.closePath()
    for target in pens:
        glyph = target.glyph()
        if glyph.numberOfContours > 1:
            glyph.flags[0] |= 0x40  # OVERLAP_SIMPLE
        yield glyph


def master(family, weight, source, shapes):
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(list(shapes))
    fb.setupCharacterMap(CMAP)
    fb.setupGlyf(shapes)
    metrics = {k:(round(v["adv"]), getattr(shapes[k], "xMin", 0))
               for k,v in source["glyphs"].items()}
    mono = family.endswith(" Mono")
    metrics[".notdef"] = (620 if mono else 500, 60)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=900, descent=-300)
    revised = "r.angle" in shapes
    version = {"Type of Joy Text": "0.970", "Type of Joy Display": "0.960"}.get(family, "0.950")
    fb.font["head"].fontRevision = float(version)
    fb.setupNameTable(dict(familyName=family, styleName="Regular",
                           fullName=family+" Regular", psName=family.replace(" ","")+"-Regular",
                           uniqueFontIdentifier=family+" Proof "+version, version="Version "+version))
    fb.setupOS2(version=4, fsSelection=0xC0, fsType=0, usWeightClass=weight,
                sTypoAscender=900, sTypoDescender=-300,
                usWinAscent=900, usWinDescent=300, sxHeight=shapes["x"].yMax, sCapHeight=700)
    fb.setupPost(isFixedPitch=int(mono))
    if mono:
        fb.font["OS/2"].panose.bFamilyType = 2
        fb.font["OS/2"].panose.bProportion = 9
    # Apply spacing to the substituted glyphs as well as their defaults.
    variants = {c: [name for name in shapes if name.split(".")[0] == c] for c in ascii_letters}
    kerning = []
    for (first, second), value in source["kern"].items():
        for left in variants[first]:
            for right in variants[second]:
                amount = value
                if first in "gqj" and second == "j":
                    if right in ("j.step", "j.shelf", "j.plain", "j.dot"):
                        continue
                    if right == "j":
                        amount = round(value * .55)
                kerning.append(f"pos {left} {right} {amount};")
    features = f"feature kern {{ {' '.join(kerning)} }} kern; " if kerning else ""
    features += 'feature ss01 { featureNames { name "Alternate a"; }; sub a by a.alt; } ss01;'
    if revised:
        features += """
            feature ss02 {
                featureNames { name "Angled r"; };
                sub r by r.angle;
            } ss02;
            feature ss03 {
                featureNames { name "Rounded r"; };
                sub r by r.round;
            } ss03;
        """
        # Keep the paired J and j sets alongside lowercase-only alternatives.
        for tag, variant in [("ss04", "step"), ("ss05", "shelf"), ("ss06", "dot"),
                             ("ss08", "sweep"), ("ss09", "hook")]:
            paired = tag in ("ss05", "ss06")
            label = variant.title() + (" J and j" if paired else " j")
            capital = f"sub J by J.{variant};" if paired else ""
            features += f"""
                feature {tag} {{
                    featureNames {{ name "{label}"; }};
                    {capital}
                    sub j by j.{variant};
                }} {tag};
            """
        features += 'feature ss10 { featureNames { name "Original J"; }; sub J by J.original; } ss10;'
        # Bridge is now the default. Keep ss12 selecting it in existing layouts.
        features += 'feature ss12 { featureNames { name "Bridge a"; }; sub a.original by a; } ss12;'
        features += 'feature cv01 { sub a by a.original; } cv01;'
        for n, variant in [(11,"loop"),(13,"cut"),(14,"tangent")]:
            features += f'feature ss{n:02d} {{ featureNames {{ name "{variant.title()} a"; }}; sub a by a.{variant}; }} ss{n:02d};'
        for tag, letter, variant in [
            ("ss15","r","bend"), ("ss16","r","ramp"), ("ss17","r","drop"),
            ("ss18","r","sweep"), ("ss19","r","flat"), ("ss20","j","plain"),
        ]:
            features += f'feature {tag} {{ featureNames {{ name "{variant.title()} {letter}"; }}; sub {letter} by {letter}.{variant}; }} {tag};'
    if mono:
        features += 'feature cv02 { sub f by f.slab; } cv02;'
        features += 'feature cv03 { sub y by y.curve; } cv03;'
    features += 'feature cv04 { sub zero by zero.plain; } cv04;'
    features += 'feature cv05 { sub seven by seven.plain; } cv05;'
    features += 'feature cv06 { sub zero by zero.dot; } cv06;'
    features += 'feature cv07 { sub seven by seven.tip; } cv07;'
    if "ampersand.curved" in shapes:
        features += 'feature cv09 { sub ampersand by ampersand.curved; } cv09;'
    else:
        features += 'feature cv08 { sub ampersand by ampersand.straight; } cv08;'
    addOpenTypeFeaturesFromString(fb.font, features)
    return fb.font


def make(style):
    family = "Type of Joy " + style
    weights = [300,400,500,600,700,800,900] if style in REVISED else [300,400,650,900]
    js = f"""import {{draw}} from './toj.mjs';
    console.log(JSON.stringify({weights}.map(w=>draw('{style}',w))))"""
    sources = json.loads(subprocess.check_output(
        ["node","--input-type=module","-e",js],cwd=HERE))
    pen = TTGlyphPen(None)
    for left, bottom, right, top in [(60,0,440,700),(395,45,105,655)]:
        pen.moveTo((left,bottom))
        pen.lineTo((left,top))
        pen.lineTo((right,top))
        pen.lineTo((right,bottom))
        pen.closePath()
    missing = pen.glyph()
    masters = [{".notdef":missing} for _ in weights]
    for name in sources[0]["glyphs"]:
        curves = outlines([s["glyphs"][name] for s in sources])
        for shapes, glyph in zip(masters,curves,strict=True):
            shapes[name] = glyph
    doc = DesignSpaceDocument()
    doc.addAxisDescriptor(name="Weight",tag="wght",minimum=300,default=400,maximum=900)
    for w, source, shapes in zip(weights,sources,masters):
        doc.addSourceDescriptor(name=str(w),location={"Weight":w},
                                font=master(family,w,source,shapes))
    values = []
    for w, name in INSTANCES.items():
        doc.addInstanceDescriptor(familyName=family, styleName=name, location={"Weight":w},
                                  postScriptFontName=family.replace(" ","")+"-"+name)
        value = dict(value=w, name=name)
        if w == 400:
            value.update(flags=2, linkedValue=700)
        values.append(value)
    font,_,_ = build(doc)
    buildStatTable(font, [dict(tag="wght", name="Weight", values=values)])
    font["gasp"] = newTable("gasp")
    font["gasp"].gaspRange = {65535: 0x0A}  # Smooth unhinted outlines at all sizes.
    assert set(font["gvar"].variations) >= set(CMAP.values()) - {"space"}
    for ext in ("ttf","woff2"):
        path = OUT / (family.replace(" ","")+"."+ext)
        font.flavor = None if ext=="ttf" else ext
        font.save(path)
        check = TTFont(path)
        assert check.getBestCmap()==CMAP
        # A named weight alone does not guarantee a distinct master.
        if style in REVISED:
            axis = check["fvar"].axes[0]
            for name in ("B","a","e","m","four"):
                peaks = {round(axis.defaultValue + variation.axes["wght"][1] *
                               (axis.maxValue - axis.defaultValue))
                         for variation in check["gvar"].variations[name]}
                assert {600,700,800,900} <= peaks, (style, name, peaks)
        for w in sorted(set(weights + [535, 650, 750, 850])):
            instance = instantiateVariableFont(check, {"wght":w})
            if style == "Mono":
                assert instance["post"].isFixedPitch and "GPOS" not in instance
                assert {advance for advance, _ in instance["hmtx"].metrics.values()} == {620}
            for name in (set(CMAP.values()) - {"space"}) | {n for n in masters[0] if n.startswith("ampersand.")}:
                shape = instance["glyf"][name]
                assert shape.xMax > shape.xMin and shape.yMax > shape.yMin, (style, w, name)
                assert instance["hmtx"][name][0] > 0, (style, w, name)
        print(path)


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--first", action="store_true", help="Rebuild the original proof set")
    parser.add_argument("--studies", action="store_true", help="Build the Circle and Mix studies")
    parser.add_argument("--chunky", action="store_true", help="Build three alternate heavy designs")
    args = parser.parse_args()
    styles = (["Compact","Blend","Round"] if args.first else ["Circle","Mix"] if args.studies
              else ["Chunky A","Chunky B","Chunky C"] if args.chunky else ["Text","Display","Mono","Chunky"])
    for style in styles:
        make(style)
