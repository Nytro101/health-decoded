"""Original hand-drawn doodles for the page backgrounds, drawn for Health Decoded.

Every motif is authored here on a 48 x 48 grid: no icon set is used. Each motif is a list of
(path, fill) pairs. The path is stroked in the motif's ink colour. The fill is None (line only),
"a" (the stronger accent wash) or "l" (a pale highlight).
"""

DOODLES = {
    # ---- health ----
    "capsule": ("rotate(-35 24 24)", [
        ("M24 17h10a7 7 0 0 1 0 14H24z", "a"),
        ("M14 17h20a7 7 0 0 1 0 14H14a7 7 0 0 1 0-14z", None),
        ("M12.5 21.5q1.5-1.6 4-1.6", None),
    ]),
    "pill-bottle": (None, [
        ("M16 7h16v7H16z", "a"),
        ("M14 14h20v24a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z", None),
        ("M14 21h20v12H14z", "l"),
        ("M24 24v6M21 27h6", None),
        ("M19 7v7M24 7v7M29 7v7", None),
    ]),
    "stethoscope": (None, [
        ("M14 7v9a8 8 0 0 0 16 0V7", None),
        ("M11.5 7h5M27.5 7h5", None),
        ("M22 24v8a8 8 0 0 0 16 0v-5", None),
        ("M38 19a4 4 0 1 1 0 8a4 4 0 1 1 0-8z", "a"),
    ]),
    "heart-pulse": (None, [
        ("M24 40C11 31 6 23 9 16c3-6 11-7 15-1c4-6 12-5 15 1c3 7-2 15-15 24z", "a"),
        ("M4 25h10l3-6 4 12 4-10 2 4h17", None),
    ]),
    "glucose-meter": (None, [
        ("M15 5h18a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z", None),
        ("M15.5 10h17v11h-17z", "l"),
        ("M19 13.5v4.5M22 13.5h3v2.2h-3v2.3h3M28 13.5v4.5h2.5", None),
        ("M24 28a3.2 3.2 0 1 1 0 6.4a3.2 3.2 0 1 1 0-6.4z", "a"),
        ("M21 41v5h6v-5", None),
    ]),
    "drop": (None, [
        ("M24 5C24 5 12 19 12 29a12 12 0 0 0 24 0C36 19 24 5 24 5z", "a"),
        ("M17.5 29.5a6.5 6.5 0 0 0 4.5 6", None),
    ]),
    "insulin-pen": ("rotate(-38 24 24)", [
        ("M6 20.5h27v7H6z", None),
        ("M20 22.5h9v3h-9z", "a"),
        ("M33 20.5h6l3 3.5-3 3.5h-6", "l"),
        ("M10 20.5v7M13 20.5v7", None),
    ]),
    "bandage": ("rotate(-30 24 24)", [
        ("M10 17h28a7 7 0 0 1 0 14H10a7 7 0 0 1 0-14z", None),
        ("M17 17h14v14H17z", "a"),
        ("M21 21.5h.1M27 21.5h.1M24 24h.1M21 26.5h.1M27 26.5h.1", None),
    ]),
    "water-glass": (None, [
        ("M13.8 20h20.4L32 41H16z", "a"),
        ("M12.5 7h23l-3.5 34H16z", None),
        ("M20 27.5a1.6 1.6 0 1 1 0 .1M26 33a1.3 1.3 0 1 1 0 .1M27 24a1 1 0 1 1 0 .1", None),
    ]),
    "apple": (None, [
        ("M24 15c-3-2-10-3-13 3-3 7 1 17 6 21 3 2 5 1 7 0 2 1 4 2 7 0 5-4 9-14 6-21-3-6-10-5-13-3z", "a"),
        ("M24 15c0-4 1-6 3-8.5", None),
        ("M26.5 11.5c3-4 8-4.5 10.5-2.5-2 4-7.5 4.5-10.5 2.5z", "l"),
        ("M15 22c-1 3-.5 6 1 8", None),
    ]),
    "carrot": (None, [
        ("M31 11L10 38.5c-1 1.8 .8 3 2 2l24-21.5c3.4-3.2 .4-9.2-5-8z", "a"),
        ("M22.5 21.5l3 3M17.5 28l3 3M28 15.5l2 2", None),
        ("M33 12.5c1-4 4-6.5 7.5-6.5M35.5 14.5c3-2 6.5-2 8.5 0M32 11c-1.2-3 0-6 2.2-8", None),
    ]),
    "salad-bowl": (None, [
        ("M15 22c-1-5 2-9 6-9 0 4-2 7-6 9zM22 20c1-5 5-8 9-7-1 4-4 7-9 7zM29 22c2-4 6-6 10-4-2 3-5 5-10 4z", "l"),
        ("M6 23h36a18 15 0 0 1-36 0z", "a"),
        ("M17 42h14", None),
    ]),
    "sneaker": (None, [
        ("M5 33c0-6 2-15 4.5-19h8c1 4 4 6.5 8 7.5l12.5 4c4 1 6 4 6 7v2.5H5z", "l"),
        ("M5 35h39", None),
        ("M16 20l4 1.6M17 24.5l5 1.6M19 29h8", None),
        ("M5 38.5h39", None),
    ]),
    "footprints": (None, [
        ("M15 18c-4.5 0-6.5 6-5.5 12 1 5 7.5 5 8.5 0 1-5 1-12-3-12z", "a"),
        ("M11 13.5a1.5 1.5 0 1 1 0 .1M15 12a1.5 1.5 0 1 1 0 .1M18.5 13.5a1.3 1.3 0 1 1 0 .1", None),
        ("M33 22c-4.5 0-6.5 6-5.5 12 1 5 7.5 5 8.5 0 1-5 1-12-3-12z", "a"),
        ("M29 17.5a1.5 1.5 0 1 1 0 .1M33 16a1.5 1.5 0 1 1 0 .1M36.5 17.5a1.3 1.3 0 1 1 0 .1", None),
    ]),
    # ---- reading, thinking, words ----
    "open-book": (None, [
        ("M24 14c-5-4-12-4.5-18-2v26c6-2 13-1.5 18 2c5-3.5 12-4 18-2V12c-6-2.5-13-2-18 2z", "l"),
        ("M24 14v26", None),
        ("M10 19c4-1 7-1 10 1M10 25c4-1 7-1 10 1M10 31c4-1 7-1 10 1M28 20c3-2 6-2 10-1M28 26c3-2 6-2 10-1", None),
    ]),
    "notebook": (None, [
        ("M12 6h24a2 2 0 0 1 2 2v32a2 2 0 0 1-2 2H12z", "l"),
        ("M16 6v36", None),
        ("M9 11h6M9 17h6M9 23h6M9 29h6M9 35h6", None),
        ("M27 26c-4-2.5-6-5-4.5-7.5 1-1.6 3.5-1.5 4.5.5 1-2 3.5-2.1 4.5-.5 1.5 2.5-.5 5-4.5 7.5z", "a"),
    ]),
    "pencil": ("rotate(-40 24 24)", [
        ("M7 20.5h27l7 3.5-7 3.5H7z", None),
        ("M34 20.5v7", None),
        ("M38.5 22.2l2.5 1.8-2.5 1.8z", "a"),
        ("M7 20.5h5v7H7z", "a"),
        ("M14 24h16", None),
    ]),
    "speech": (None, [
        ("M9 9h30a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H22l-8 7.5V33H9a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4z", "l"),
        ("M16 21a1.7 1.7 0 1 1 0 .1M24 21a1.7 1.7 0 1 1 0 .1M32 21a1.7 1.7 0 1 1 0 .1", None),
    ]),
    "quote": (None, [
        ("M20 13c-6 2-10 7-10 13a6 6 0 1 0 6-6c0-3 2-5 5-6z", "a"),
        ("M38 13c-6 2-10 7-10 13a6 6 0 1 0 6-6c0-3 2-5 5-6z", "a"),
    ]),
    "lightbulb": (None, [
        ("M24 7a12 12 0 0 0-7.5 21.3c1.4 1.2 2.5 3 2.5 4.7h10c0-1.7 1.1-3.5 2.5-4.7A12 12 0 0 0 24 7z", "l"),
        ("M19.5 37h9M20.5 41h7", None),
        ("M21 27l3-6.5 3 6.5", None),
        ("M5 19h3.5M39.5 19h3.5M9.5 7l2.5 2.5M38.5 7L36 9.5", None),
    ]),
    "magnifier": (None, [
        ("M20 7a13 13 0 1 1 0 26a13 13 0 1 1 0-26z", "l"),
        ("M29.5 29.5L41 41", None),
        ("M36.5 37.5l4-4 3.5 3.5-4 4z", "a"),
        ("M13 17a8 8 0 0 1 5-4.5", None),
    ]),
    "tag": (None, [
        ("M25 6H10a4 4 0 0 0-4 4v15l18 18 19-19z", "l"),
        ("M14.5 11.5a3 3 0 1 1 0 6a3 3 0 1 1 0-6z", "a"),
        ("M21 27l8-8M25 31l7-7", None),
    ]),
    "letter-card": (None, [
        ("M9 9h30a2 2 0 0 1 2 2v26a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2z", "l"),
        ("M13 33l6-17 6 17M15.2 27h7.6", None),
        ("M29 19h7M29 24h7M29 29h5", None),
        ("M7 15h34", None),
    ]),
    "bookmark": (None, [
        ("M14 5h20v38l-10-8-10 8z", "a"),
        ("M19 13h10M19 18h7", None),
    ]),
    # ---- care and home ----
    "hands-heart": (None, [
        ("M24 23c-5.5-3.2-8.5-6.5-6.6-10.2 1.2-2.6 5-2.8 6.6.2 1.6-3 5.4-2.8 6.6-.2 1.9 3.7-1.1 7-6.6 10.2z", "a"),
        ("M5 29c4 0 8 1 11.5 3h9c2.2 0 2.2 3.2 0 3.2h-8", None),
        ("M17.5 35.2h9.5c4 0 9-4 13-7 2.2-1.6 4.4.8 2.4 3-4 4.3-9 9-15.5 9H5", None),
    ]),
    "house": (None, [
        ("M12 19v21h24V19", "l"),
        ("M7 22L24 7.5 41 22", None),
        ("M21 40V30h6v10", "a"),
        ("M31 13V8h4v8.5", None),
    ]),
    "teacup": (None, [
        ("M10 20h24v6a12 12 0 0 1-24 0z", "a"),
        ("M34 22h2.5a4.5 4.5 0 0 1 0 9H33", None),
        ("M6 41h32", None),
        ("M16.5 15.5c-2-3 2-5 0-8.5M22.5 15.5c-2-3 2-5 0-8.5M28.5 15.5c-2-3 2-5 0-8.5", None),
    ]),
    "phone": (None, [
        ("M15 7c-4.5 2-6.5 6.5-4.5 12.5 3 9 9 15 18 18 6 2 10.5 0 12.5-4.5l-6.5-5-4 3.5c-4.5-2-8.5-6-10.5-10.5L23.5 17z", "l"),
        ("M30 9a9 9 0 0 1 9 9M30 4a14 14 0 0 1 14 14", None),
    ]),
    "clock": (None, [
        ("M24 7a17 17 0 1 1 0 34a17 17 0 1 1 0-34z", "l"),
        ("M24 14v10l7 4", None),
        ("M24 9.5v2M24 36.5v2M9.5 24h2M36.5 24h2", None),
    ]),
    "calendar": (None, [
        ("M8 12h32v28H8z", None),
        ("M8 12h32v7H8z", "a"),
        ("M16 8v7.5M32 8v7.5", None),
        ("M14 27l2.5 2.5 4-5", None),
        ("M27 25h.1M33 25h.1M15 34h.1M21 34h.1M27 34h.1M33 34h.1", None),
    ]),
    "clipboard": (None, [
        ("M12 9h24v33H12z", "l"),
        ("M19 5.5h10v6.5H19z", "a"),
        ("M16 20l2 2 3.5-4M25 20h7M16 28l2 2 3.5-4M25 28h7M25 36h7", None),
    ]),
    "link": ("rotate(-45 24 24)", [
        ("M27 19h11a5 5 0 0 1 0 10H27a5 5 0 0 1 0-10z", "a"),
        ("M10 19h11a5 5 0 0 1 0 10H10a5 5 0 0 1 0-10z", None),
        ("M17 24h14", None),
    ]),
    "plant": (None, [
        ("M14 30h20l-3 12H17z", "a"),
        ("M12 26h24v4H12z", None),
        ("M24 26V12", None),
        ("M24 19c-6.5 0-9.5-4-9.5-8.5 5.5 0 9.5 3.5 9.5 8.5zM24 15c5.5 0 8.5-3.5 8.5-8 -5.5 0-8.5 3.5-8.5 8z", "l"),
    ]),
    "fingerprint": (None, [
        ("M10 24c1.5-8 7-12.5 14-12.5S36.5 16 38 24", None),
        ("M14 32c0-8.5 4-14 10-14s10 5.5 10 13", None),
        ("M18.5 37c0-7.5 1.5-13 5.5-13s5.5 4.5 5.5 10", None),
        ("M24 30v10", None),
        ("M13 9.5c3-2.3 7-3.5 11-3.5s8 1.2 11 3.5", None),
    ]),
    "id-card": (None, [
        ("M8 11h32a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3z", "l"),
        ("M17 17.5a4 4 0 1 1 0 8a4 4 0 1 1 0-8z", "a"),
        ("M10.5 32c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5", None),
        ("M28 20h9M28 25h9M28 30h6", None),
    ]),
    # ---- outdoors, path, time of day ----
    "sun": (None, [
        ("M24 16a8 8 0 1 1 0 16a8 8 0 1 1 0-16z", "a"),
        ("M24 5v5M24 38v5M5 24h5M38 24h5M10.5 10.5l3.5 3.5M34 34l3.5 3.5M37.5 10.5L34 14M14 34l-3.5 3.5", None),
    ]),
    "moon": (None, [
        ("M28 7a16 16 0 1 0 13 26A13.5 13.5 0 0 1 28 7z", "a"),
        ("M11 10l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z", None),
        ("M38 17h.1", None),
    ]),
    "mountain": (None, [
        ("M3 41L18 17l7 10 5-6 15 20z", "l"),
        ("M13.5 24.5l4.5 2.5 3.5-3", None),
        ("M18 17V5.5l8.5 3.2-8.5 3.3", "a"),
    ]),
    "compass": (None, [
        ("M24 7a17 17 0 1 1 0 34a17 17 0 1 1 0-34z", "l"),
        ("M24 12l4.5 12H19.5z", "a"),
        ("M19.5 24h9L24 36z", None),
        ("M24 7v3M24 38v3M7 24h3M38 24h3", None),
    ]),
    "map": (None, [
        ("M5 12l11.5-4 15 4 11.5-4v28l-11.5 4-15-4L5 40z", "l"),
        ("M16.5 8v28M31.5 12v28", None),
        ("M9 31c4-2 6-8.5 11-6.5s6 4.5 10.5-2", "dash"),
        ("M33.5 14.5l4.5 4.5M38 14.5l-4.5 4.5", None),
    ]),
    "cloud": (None, [
        ("M13 35a7 7 0 0 1-1-14 10 10 0 0 1 19-3 8 8 0 0 1 5 17z", "l"),
    ]),
    # ---- achievement ----
    "trophy": (None, [
        ("M16 8h16v10a8 8 0 0 1-16 0z", "a"),
        ("M16 11h-4a4.5 4.5 0 0 0 4.5 8M32 11h4a4.5 4.5 0 0 1-4.5 8", None),
        ("M24 26v7", None),
        ("M17 41h14l-2-8H19z", "l"),
    ]),
    "medal": (None, [
        ("M17 5l7 15M31 5l-7 15", None),
        ("M24 20a10.5 10.5 0 1 1 0 21a10.5 10.5 0 1 1 0-21z", "a"),
        ("M24 25l1.8 3.7 4 .5-3 2.8.8 4-3.6-2-3.6 2 .8-4-3-2.8 4-.5z", "l"),
    ]),
    "star": (None, [
        ("M24 5l5.5 12 13 1.4-9.8 8.8 2.8 12.8L24 33.4 12.5 40l2.8-12.8-9.8-8.8 13-1.4z", "a"),
    ]),
    "target": (None, [
        ("M24 8a16 16 0 1 1 0 32a16 16 0 1 1 0-32z", "l"),
        ("M24 14a10 10 0 1 1 0 20a10 10 0 1 1 0-20z", None),
        ("M24 20a4 4 0 1 1 0 8a4 4 0 1 1 0-8z", "a"),
        ("M24 24L41 7M36 7h5v5", None),
    ]),
    "stairs": (None, [
        ("M6 41h9v-8h9v-8h9v-8h9v24z", "l"),
        ("M6 41h9v-8h9v-8h9v-8h9", None),
        ("M37 17V6l6 2.5-6 2.5", "a"),
    ]),
    "seedling": (None, [
        ("M9 41c4.5-3.5 25.5-3.5 30 0", None),
        ("M24 39V22", None),
        ("M24 26c-7 0-11-4.5-11-10 6.5 0 11 4 11 10z", "a"),
        ("M24 22c6 0 9.5-4 9.5-9-6 0-9.5 3.5-9.5 9z", "l"),
    ]),
    "check-circle": (None, [
        ("M24 7a17 17 0 1 1-.1 0z", "a"),
        ("M16 24.5l5.5 5.5L33 18", None),
    ]),
}

THEMES = {
    "stories": ["open-book", "speech", "teacup", "lightbulb", "quote", "heart-pulse", "pencil",
                "moon", "bookmark", "plant", "notebook", "drop"],
    "journey": ["map", "compass", "mountain", "sneaker", "sun", "apple", "footprints", "water-glass",
                "calendar", "seedling", "glucose-meter", "cloud"],
    "progress": ["trophy", "medal", "target", "stairs", "star", "seedling", "clipboard", "check-circle",
                 "heart-pulse", "mountain", "calendar", "sun"],
    "caregiver": ["hands-heart", "house", "teacup", "pill-bottle", "phone", "clock", "plant",
                  "clipboard", "speech", "stethoscope", "calendar", "heart-pulse"],
    "resources": ["magnifier", "open-book", "phone", "link", "lightbulb", "clipboard", "map", "tag",
                  "bookmark", "stethoscope", "salad-bowl", "capsule"],
    "glossary": ["letter-card", "magnifier", "speech", "open-book", "pencil", "lightbulb", "quote",
                 "tag", "bookmark", "insulin-pen", "drop", "glucose-meter"],
    "profile": ["fingerprint", "id-card", "plant", "teacup", "notebook", "sneaker", "sun", "apple",
                "star", "bandage", "carrot", "moon"],
}
