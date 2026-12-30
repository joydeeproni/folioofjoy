# Type of Joy 1.000 release candidate

Text, Display, Mono and Chunky now cover the Google Fonts Latin Core set:
accented letters, Æ Ø Œ ß Ð Þ and their relatives, currency, punctuation,
symbols and combining accents. The letters, figures and punctuation of 0.970
are unchanged, and the build checks that on every run. The eight studies
stay as they were.

In 0.970, Text redrew the lowercase w as a single outline with more open
joins for small labels, and Display aligned the inner tips of s with c and
the lower tip of e across the weight range.

The lowercase s has rounder turns, a flatter middle stroke and angled ends.
The heavier cuts of Text and Display have a narrower s. Mono keeps its
620-unit advance at every weight.

The four main fonts, three Chunky studies and five early studies each have
a 300–900 weight axis. All 12 include lining figures and punctuation.
The default zero has a diagonal slash and the seven has a crossbar and
a short downstroke at the left tip. For the plain forms, enable cv04 and cv05.

- **Text** has taller lowercase letters, open curves, a barred I and a curved l.
  Try 14 px at 450 for labels and 16 px at 400 with a 1.55 line height for reading.
- **Display** develops the compact Grotesk study for headlines. The heavier
  weights leave more room inside the e and o. Try 650–800.
- **Mono** uses a 620-unit cell, a curved J and a curled Q.
  Every character, including space and alternates, has the same advance.
  Leave word spacing and pair adjustments at zero to align columns.
- **Chunky** has wide capitals with thick uprights and small counters.
  The R has a curved leg like Text. The S has smoother transitions
  between the middle stroke and the upper and lower curves.
  Try 800–900 for short titles.

### Heavier weights

Text, Display and Mono have separate masters for SemiBold (600), Bold (700),
ExtraBold (800) and Black (900). The columns in `heavyMaster` specify the
strokes, counters, widths and spacing for each cut in that order. The
`heavy*` drawing functions and `p.pick` calls place the curves and joins
at each weight. Simple outlines share construction across weights.
Mono retains its fixed pitch. Chunky and the studies keep their original
weight progression.

### Symbols

Each font includes two ampersands. Chunky uses the straight arm by default.
Choose cv09 for the curved arm. Text, Display, Mono and all eight studies
use the curved arm by default. Choose cv08 for the straight arm in those fonts.

Mono has a shorter @ drawn inside its 620-unit
cell. Chunky and its three studies have a broader opening between the
tail and the outer ring. Text and Display retain their original @.

### Chunky studies

Build the three extra designs with `uv run type-of-joy/build.py --chunky`.
A is a compact grotesk with round bowls. B has softened corners and large
dots. C is a tall, condensed cut. These are separate families in the Studies tab.

## OpenType choices

The four numeral options work in all 12 fonts. The letter options below
apply to the main families and Chunky studies unless marked otherwise.

| OpenType setting | Result |
| --- | --- |
| Default | Bridge a, Arc r, Step J and Inset j |
| Mono default | Curved J, long foot on j, slab r |
| cv04 | Plain zero |
| cv05 | Plain seven |
| cv06 | Dotted zero |
| cv07 | Seven with the downstroke only |
| cv08 | Straight-arm ampersand in Text, Display, Mono and all studies |
| cv09 | Curved-arm ampersand in Chunky |
| cv02 | Foot on f in Mono |
| cv03 | Curved y in Mono |
| cv01 | Original double-storey a |
| ss01 | Single-storey a |
| ss02 | Angled r |
| ss03 | Rounded r |
| ss04 | A · Step j |
| ss05 | Shelf J and j |
| ss06 | Dot J and j |
| B · default | Inset j (previously ss07) |
| ss08 | C · Sweep j |
| ss09 | D · Hook j |
| ss10 | Original uppercase J (Step in Mono) |
| ss11 | Loop a (double-storey) |
| ss12 | Bridge a (now the default) |
| ss13 | Cut a (single-storey) |
| ss14 | Tangent a (single-storey) |
| ss15 | Bend r |
| ss16 | Ramp r |
| ss17 | Drop r |
| ss18 | Sweep r |
| ss19 | Previous flat r |
| ss20 | Previous plain j |

Choose one set per letter. Try “Service is joy”, “Illustration” and “June”.
In Mono, the standard j adds a flag, and the r has a longer shoulder and foot.

## Languages and accents

Text, Display and Chunky have 499 glyphs for 375 characters. Mono has 504
glyphs for 373 characters. Every glyph name in the Google Fonts Latin Core
list is present in all four. Beyond that list they add ₹, ʻ, a dotted circle
and the extra accented letters of Esperanto, Welsh, Guaraní, Latin with
breves, pinyin and others. Text, Display and Chunky also have Ĳ and ĳ.

- Accents are separate marks placed by anchors, so a combining accent typed
  after any letter sits where the built-in accented letter has it. A second
  accent stacks on the first.
- Capitals and tall letters take a flatter set of accents automatically.
- i and j lose their dot under an accent.
- Catalan l·l and L·L use a tighter dot. Romanian and Moldovan Ş and ş use
  the comma form. Turkish, Azerbaijani, Crimean Tatar, Kazakh and Tatar keep
  the dot on i.
- Every stylistic set also changes the accented forms of its letter.
- Accented letters share the kerning of their base letter. Pairs where an
  accent would touch its neighbour have their own value. Mono has no kerning.

The eight studies still cover the 95 printable ASCII characters, a
nonbreaking space, curly quotes, en and em dashes, an ellipsis, a bullet and
a minus sign.

## Build

Install Node.js and uv, then run from the repository root:

| Command | Result |
| --- | --- |
| `uv run type-of-joy/build.py` | Proof TTF and WOFF2 of the four families in `.context/type-of-joy/proof/` |
| `uv run type-of-joy/build.py --check` | The same, then a comparison with the 0.970 files in `.context/type-of-joy/baseline/` |
| `uv run type-of-joy/build.py --sources` | The same, and rewrites the UFO masters and designspaces in `sources/` |
| `uv run type-of-joy/build.py --release` | Rewrites `sources/`, builds them with gftools into `.context/type-of-joy/release/fonts/` and compares the result with the proofs |
| `--studies`, `--first`, `--chunky` | Circle and Mix, Compact, Blend and Round, or the three Chunky studies, in `.context/type-of-joy/fonts/` |
| `--only Text` | One family |

`toj.mjs` draws every glyph. `build.py` turns the drawings into UFO masters
and a designspace per family and compiles them with ufo2ft. Text, Display and
Mono use seven masters at 100-unit intervals from 300 to 900. Chunky and the
studies use 300, 400, 650 and 900. The weight axis runs from 300 to 900 and
defaults to 400. No font files are needed as inputs.

The `--check` comparison covers every outline and advance of 0.970 at each
master and six weights in between, every pair of ASCII and punctuation
characters, and every OpenType alternate. It stops the build on any change.

`sources/` is generated. Change `toj.mjs` or `build.py`, then run
`--sources` or `--release`. Do not edit the UFOs by hand. The same folder can
be built without this repository's script:

```sh
cd type-of-joy/sources
gftools builder config.yaml
```

That writes `type-of-joy/fonts/`, which git ignores.

## Release status

Version 1.000 is a release candidate. It has not been published or submitted.
`OFL.txt` holds the SIL Open Font License with a proposed copyright line that
Joy still has to confirm. See the [Google Fonts plan](GOOGLE-FONTS.md) for the
checks that pass and the steps only Joy can take.
