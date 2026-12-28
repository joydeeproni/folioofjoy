# Type of Joy 0.970

Text 0.970 redraws the lowercase w as a single outline with more open
joins for small labels. Its advance and spacing are unchanged.
Display 0.960 aligns the inner tips of s with c and the lower tip of e
across the weight range. Mono and Chunky remain at 0.950.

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

## Build

Run `uv run type-of-joy/build.py` from the repository root with Node.js and uv
installed. The script runs the drawing code in `toj.mjs`, converts corresponding
curves together and compiles the masters with FontTools. Text, Display and
Mono use seven masters at 100-unit intervals from 300 to 900. Chunky and
the studies use 300, 400, 650 and 900. The build checks the resulting files.
Each family has one variable TTF and one
WOFF2 in `.context/type-of-joy/fonts/`. The weight axis runs from 300 to 900
and defaults to 400. No font files are needed as inputs.

Pass `--studies` for Circle and Mix or `--first` for Compact, Blend and Round.

## Release status

These files are a pre-release proof. The project has no open-source license yet.
See the [Google Fonts plan](GOOGLE-FONTS.md) for coverage, licensing and release tasks.

## Coverage

All 12 fonts include the 95 printable ASCII characters, a nonbreaking space,
curly quotes, en and em dashes, an ellipsis, a bullet and a minus sign.
Accented letters and other characters need a fallback. These are design
proofs with preliminary kerning and unhinted outlines.
