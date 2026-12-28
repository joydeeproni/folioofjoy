# Type of Joy · Google Fonts release plan

**0.930 is an installable proof.** You can open-source the project independently
of Google's review. The family has no public license yet. No submission has been
made. Keep the personal preview page and its interface assets out of the public
source repository.

## 1. Decide what to release

- Confirm the designer credit, copyright holders and permission to release each
  contribution. Review the design for originality and check “Type of Joy” with
  [Namecheck](https://namecheck.fontdata.com/) and a web search. The name
  and rights have not been cleared.
- Google expects the [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/)
  for the whole family, including related styles now and in the future.
  That includes Text, Display, Mono and Chunky. Plan for the studies as
  well. Avoid Reserved Font Names and a separate proprietary edition.
  See [Google's onboarding requirements](https://github.com/googlefonts/googlefonts.github.io/blob/main/gf-guide/onboarding.md).
- Once the rights holders agree, include the official license with a confirmed
  copyright line in `OFL.txt`. Add matching credits and license information
  to the fonts and distribute the license with releases. Follow the
  [license file guide](https://github.com/googlefonts/googlefonts.github.io/blob/main/gf-guide/license-file.md).
  All copyright holders must complete the [Google CLA](https://cla.developers.google.com/)
  for Google Fonts.

## 2. Open the sources

Create a dedicated, maintained public GitHub repository using the
[Google Fonts project template](https://github.com/googlefonts/googlefonts-project-template).
Include `toj.mjs`, `build.py`, build instructions, specimen images, credits and
the license. Keep the originals editable. The current build goes straight
from JavaScript drawings through Python to variable TTF and WOFF2.

For this custom format, [Google asks for a conversion script and checked-in UFO sources](https://github.com/googlefonts/googlefonts.github.io/blob/main/gf-guide/onboarding.md).
Export each master as a UFO, an editable font source format. Add a
`.designspace` describing the weight axis and masters. Rebuild with
[fontmake](https://github.com/googlefonts/fontmake) and compare the outlines,
spacing, kerning and alternate letters to these proofs. That export step
is still needed.

## 3. Complete the character set and test

All 12 designs cover **105 of 319 encoded characters** in the
[Latin Core list used for this audit](https://github.com/googlefonts/glyphsets/blob/0ac0e515473e39247683ed473fd74728671e2364/data/results/txt/prod-names/GF_Latin_Core.txt).
The source download includes the 214 missing characters in
`qa/missing-latin-core.csv`. Start with accent marks and their placement, then
build accented letters and complete the remaining letters, symbols and
punctuation. Check the unencoded forms separately, including the Catalan
middle dots, alternate caron and Turkish i. Test accented strings, punctuation
and line spacing across weights. Verify Mono's fixed pitch.

The four main TTFs were checked separately with Fontspector 1.9.3 using the
Google Fonts profile with network checks disabled. See `qa/` in the source
download for the reports.

| Family | Pass | Fail | Warn | Skip | Info |
| --- | ---: | ---: | ---: | ---: | ---: |
| Text | 116 | 5 | 14 | 70 | 6 |
| Display | 117 | 5 | 14 | 70 | 5 |
| Mono | 115 | 5 | 14 | 72 | 5 |
| Chunky | 116 | 5 | 14 | 70 | 6 |

Each report flags missing Latin Core coverage, missing code page declarations,
missing designer credit and two version checks. Calculate code pages after
coverage is complete. Add verified credits and reserve version 1.000 for the
first finished release. Review all warnings. Rerun the full
[Google Fonts quality checks](https://github.com/googlefonts/googlefonts.github.io/blob/main/gf-guide/qa.md)
with network access on the release repository for each family.

```sh
fontspector --profile googlefonts 'fonts/variable/TypeofJoyText[wght].ttf'
```

## 4. Request review

Publish a tagged release and open an [Add Font issue](https://github.com/google/fonts/issues/new?template=1_add-font.md&title=Add%20Type%20of%20Joy)
with the repository link, final app menu names, a short description and a
specimen image. Check only verified items in the
[submission checklist](https://github.com/google/fonts/blob/main/.github/ISSUE_TEMPLATE/1_add-font.md).
Disclose AI involvement and respond to reviewer feedback. Acceptance is
subject to Google's review.

**Draft description**

Type of Joy is a geometric grotesk family for reading, interfaces, code and
headlines. Its four variable designs share a slashed zero and crossed seven,
with a wide Chunky cut for short titles.

**Draft AI disclosure for Joy to review**

Joy directed the design and selected and refined letterforms through
successive proofs. OpenAI Codex generated and revised the procedural outlines,
font-building code and previews in response to that direction. Grain and
Gellix were visual references. No third-party font files were used as build
inputs.
