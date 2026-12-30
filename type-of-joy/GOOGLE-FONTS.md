# Type of Joy · Google Fonts release plan

**1.000 is a release candidate.** Text, Display, Mono and Chunky cover the
Google Fonts Latin Core set, build from checked-in sources and pass the Google
Fonts checks with no failures. Nothing has been published or submitted. The
steps in section 4 need Joy.

**On hold since 2026-12-30.** Joy is testing the fonts and will send
improvements. Do not submit until Joy says so. The Bangla draft
(`bangla*.mjs`, `bangla_build.py`) is parked and is not part of this release.

Keep the personal preview page and its interface assets out of the public
source repository. The eight studies are not part of this release.

## 1. What is ready

| Item | State |
| --- | --- |
| Character set | All 324 glyph names of the [Latin Core list](https://github.com/googlefonts/glyphsets/blob/main/data/results/txt/nice-names/GF_Latin_Core.txt) in every master of all four families. Text, Display and Chunky: 499 glyphs, 375 characters. Mono: 504 glyphs, 373 characters. |
| Accents | Combining marks with `mark` and `mkmk` anchors, flatter accents for capitals, dotless i and j under an accent (`ccmp`), Catalan, Romanian, Moldovan and Turkic forms (`locl`). |
| Kerning | Accented letters share their base letter's pairs. Pairs where an accent would touch get their own value. |
| 0.970 design | Unchanged. `build.py --check` compares every outline, advance, ASCII pair and alternate with the 0.970 files and passes for all four. |
| Sources | `sources/` holds 25 UFO masters, four `.designspace` files and `config.yaml` for gftools-builder, all written by `build.py` from `toj.mjs`. |
| Release build | `build.py --release` builds the sources with gftools and confirms the outlines, variations, advances, encoding, layout, names, instances and line metrics match the direct build. Files are named `fonts/variable/TypeofJoyText[wght].ttf` and so on. |
| Names and credits | Version 1.000, designer, manufacturer, URLs, copyright and OFL license fields are in the name table. |
| Line metrics | Ascender 900, descender −300, line gap 0 in `hhea` and `OS/2`, with `USE_TYPO_METRICS` set. Nothing is taller than 900 or lower than −300. |
| Instances | Light, Regular, Medium, SemiBold, Bold, ExtraBold and Black in `fvar`, with matching `STAT` values. Regular links to Bold. |
| License files | `OFL.txt` with a proposed copyright line, `AUTHORS.txt`, `CONTRIBUTORS.txt`. |
| Description | `documentation/DESCRIPTION.en_us.html`, a draft. |

The source folder is large: about 12,700 small files and 14.5 MB of text,
because each UFO stores one file per glyph and coordinates are kept at full
precision. Rounding them changes a few 0.970 outlines.

## 2. Quality checks

Fontspector 1.9.3, Google Fonts profile, network checks off, run on the files
built by gftools. Reports are in `.context/type-of-joy/qa/`.

| Family | Pass | Fail | Warn | Info | Skip |
| --- | ---: | ---: | ---: | ---: | ---: |
| Text | 130 | 0 | 8 | 8 | 61 |
| Display | 130 | 0 | 8 | 8 | 61 |
| Mono | 128 | 0 | 8 | 8 | 63 |
| Chunky | 130 | 0 | 8 | 8 | 61 |

Most skipped checks need the `METADATA.pb` file that Google's onboarding
tools write, network access, or static fonts.

```sh
fontspector --profile googlefonts --skip-network 'fonts/variable/TypeofJoyText[wght].ttf'
```

### Warnings that remain

| Check | Families | Reason |
| --- | --- | --- |
| `contour_count` | All | The a alternate, 7, semicolon, curly quotes and comma accents are built from overlapping shapes, as are i, l and r in Mono. The overlap flag is set on each. |
| `shape_languages` | All | Nine rarely used letters are not drawn: Ŋ ŋ ſ Ʒ ʒ Ǯ ǯ Ǥ ǥ. They are listed as auxiliary for Norwegian, Finnish, German and French. Mono also leaves out Ĳ and ĳ, which do not fit one cell at full weight. |
| `metadata/unreachable_subsetting` | All | Nine accents from the Latin Core list are outside Google's `latin` and `latin-ext` subsets. Nothing in the font needs to change. |
| `vendor_id` | All | `JOYS` is not registered with Microsoft. See section 4. |
| `mandatory_avar_table` | All | The weight axis is linear, so no `avar` table is needed. |
| `math_signs_width` | Text, Display, Chunky | < > and − are narrower or wider than + and =. These are 0.970 shapes and were left as approved. |
| `outline_alignment_miss` | Text, Display, Chunky | A heuristic. It reports points within a few units of a guide line on the asterisk, degree, ß, a, æ, ť and two accents. They are intended overshoots and accent positions. |
| `overlapping_path_segments` | All | M, N, W and w are built from strokes that share an edge, and ™ and the accented forms inherit that. These are 0.970 shapes. They render correctly. |
| `GDEF_spacing_marks` | Mono | Combining accents are 620 units wide like every other Mono glyph, so the font stays strictly fixed-pitch. Text engines place them from their anchors. |
| `opentype/monospace` | Mono | The compiler stores the shared advance once. The specification recommends storing it three times. |

Rerun the checks with network access on the public repository before
submitting. That run sends the family name to Google's services, so it was
left for Joy.

## 3. Design notes for Joy

These came up while reviewing renders. None was changed, because the 0.970
letters are approved.

- Chunky Light and Regular: K, k and w look heavier than H, E, h and v.
- ẞ is a simple form based on ß. A wider capital form is an option.
- Chunky Black has little room inside €, ¥, ₹ and ẞ.

## 4. What only Joy can do

1. **Confirm the license.** Google expects the [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/)
   for the whole family, including styles added later. Avoid a Reserved Font
   Name and a separate proprietary edition.
2. **Confirm the copyright line** in `OFL.txt` and `build.py`:
   `Copyright 2026 The Type of Joy Project Authors (https://github.com/joydeeproni/type-of-joy)`.
   The URL must be the public repository. Rebuild if it changes.
3. **Confirm the credits.** The fonts name Joydeep Sengupta as designer and
   manufacturer with `https://www.joydeeproni.com`. `AUTHORS.txt` and
   `CONTRIBUTORS.txt` list the name without an email address. Add one if you
   want it public.
4. **Check the name.** Search “Type of Joy” on [Namecheck](https://namecheck.fontdata.com/)
   and the web. The name and rights have not been cleared.
5. **Decide the vendor ID.** Register `JOYS` with [Microsoft](https://learn.microsoft.com/typography/vendors/register),
   or choose another four-character code and change it in `build.py`.
6. **Create the public repository** from the [Google Fonts project template](https://github.com/googlefonts/googlefonts-project-template)
   with the contents of this folder: `toj.mjs`, `build.py`, `sources/`,
   `OFL.txt`, `AUTHORS.txt`, `CONTRIBUTORS.txt`, `documentation/`,
   `requirements.txt` and `README.md`. Add specimen images. Font files are
   built by the repository, not stored in it.
7. **Sign the [Google CLA](https://cla.developers.google.com/).** Every
   copyright holder must.
8. **Publish a tagged 1.000 release**, then open an [Add Font issue](https://github.com/google/fonts/issues/new?template=1_add-font.md&title=Add%20Type%20of%20Joy)
   with the repository link, the four menu names, the description and a
   specimen image. Tick only verified items in the
   [submission checklist](https://github.com/google/fonts/blob/main/.github/ISSUE_TEMPLATE/1_add-font.md).
9. **Disclose AI involvement** in that issue and answer reviewer feedback.
   Acceptance is subject to Google's review.

**Draft description**

Type of Joy is a geometric grotesk in four variable families: Text for reading
and interfaces, Display for headlines, Mono for code and tables, and Chunky,
a wide heavy cut for short titles. They share a slashed zero, a crossed seven
and round dots, and cover the Google Fonts Latin Core set.

**Draft AI disclosure for Joy to review**

Joy directed the design and selected and refined letterforms through
successive proofs. OpenAI Codex generated and revised the procedural outlines
of the letters, figures and punctuation, the first font-building code and the
previews in response to that direction. Anthropic's Claude then generated the
accents, accented and special letters, currency signs and symbols in the same
procedural style, the mark positioning, language features and kerning for
them, and the UFO export, release build and quality-check setup. Grain and
Gellix were visual references. No third-party font files were used as build
inputs.
