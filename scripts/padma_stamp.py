"""Stamp alternates for the station prints. Coordinates follow the Padma grid."""

# Extra conjuncts for the souvenir captions. Keep the below-base strokes
# attached when shrinking these down to a single line of type.
ligatures = {
    "দ্ম": "da_ma",
    "ব্র": "ba_ra",
    "স্ট্র": "sa_tta_ra",
    "ল্য": "la_ya",
    "ন্ড": "na_dda",
    "ফ্র": "pha_ra",
    "ন্স": "na_sa",
    "র্ক": "ra_ka",
}


def mark(pattern):
    return "\n".join(pattern.split())


def stamp_blocks(source):
    shapes = {}
    for char, block in source.items():
        if not "ঀ" <= char[0] < "০":
            continue
        rows = block.strip().splitlines()
        # The two full-width rows are the matra. Expand the body back into
        # that space. Leave the loop on ং and the curved crown of প intact.
        if len(rows) >= 14 and set(rows[-14] + rows[-13]) == {"#"}:
            body = rows[-12:]
            if char in "ভত" and "#" not in body[0]:
                body = body[1:]
            rows = rows[:-14] + [body[i * len(body) // 14] for i in range(14)]
        elif char in "পগ":
            rows[:2] = [r[:-1] + "." for r in rows[:2]]
        shapes[char] = "\n".join(rows)

    shapes["অ"] = mark("""
        .............##. ....######...##. .##.#######..##. .##.##...##..##.
        .##.###..##..##. .##......##..##. .##......##..##. .###.....##..##.
        ..##....####.##. ..###..########. ...#######..###. ....#####....##.
        .............##. .............##.
    """)
    shapes["ফ"] = mark("""
        .###...###...... ..###..###...... ...###.###.####. ....###########.
        ....######...##. ..####.###...##. .###...###...##. .###...########.
        ..####.###.###.. ....######...... .....#####...... ......####......
        .......###...... .......###......
    """)
    # Pre-base i has its own ascending stroke and a short overhang.
    shapes["ি"] = mark("""
        ...########.. ..##########. .###......### .##........## .##..........
    """) + "\n" + "\n".join([".##.........."] * 14)
    shapes["ু"] = mark("..####.... .######... .##..###.. .####.###. ..##....##")
    ya = mark(
        "..###. .###.. .##... .##... .##... .###.. ..##.. ..###. ...##. ...##. ...##. ..###. .###.. .##..."
    ).splitlines()
    shapes["ল্য"] = "\n".join(r + y for r, y in zip(shapes["ল"].splitlines(), ya))
    for base in ("ব", "ফ"):
        rows = shapes[base].splitlines()
        edge = rows[-1].rfind("#") + 1
        rows.extend(
            r.ljust(len(rows[0]), ".")
            for r in (
                ".##" + "." * (edge - 6) + "###",
                ".#" + "#" * (edge - 1),
                ".." + "#" * (edge - 2),
            )
        )
        shapes[base + "্র"] = "\n".join(rows)
    shapes["র্ক"] = (
        mark(
            "..........###... .........###.... ........###..... .......###...... ......###......."
        )
        + "\n"
        + shapes["ক"]
    )
    shapes["স্ট্র"] = mark("""
        ..###........###. ...###.......###. ....###......###. ....###......###.
        .##.########.###. .#####..####.###. ..###.....##.###. ..........##.###.
        .........###.###. .........#######. .........#######. ..........######.
        .............###. .............###. ..##.........###. ..##############.
        ...#############.
    """)
    shapes["ন্ড"] = mark("""
        ........###......... ........###......... ...########......... ..#########.....###.
        .###....###.....###. .##.....###########. .####....##########. ..###...........###.
        .....###........###. .....###........###. ......###......###.. .......##########...
        ........########.... .........######.....
    """)
    shapes["ন্স"] = mark("""
        ........###....###..... ........###.....###.... ...########......###... ..#########......###...
        .###....###......###### .##.....###..##..###### .####...###..######..## ..###...###...####...##
        ........###..........## ........###..........## ........###..........## ........###..........##
        ........###..........## ........###..........##
    """)
    return shapes


def stamp_features():
    rules = []
    for text, name in ligatures.items():
        if name == "da_ma":
            continue
        sequence = " ".join(f"uni{ord(c):04X}" for c in text)
        feature = "akhn"
        rules.append(f"feature {feature} {{ sub {sequence} by {name}; }} {feature};")
    return "\n".join(rules)
