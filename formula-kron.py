import math

DIFF = {
    'Easy': -6.3,
    'Normal': -3.8,
    'Tough': -0.6,
    'Brutal': 3.2,
    'нет': -3.7,
}

# ---------- параметры ----------
CAP = 200
MIN = 10
PLATEAU_AFTER = 10.0
PLATEAU_COEF = 3.0
SMOOTH = 15.0
SMOOTH_HALF = 10.0
M_BASE = 100.0
M_SLOPE = 35.0
FAST_CAP_RATIO = 20.0
M_MIN = 0.0
M_MAX = 250.0

VARIANTS = [
    ("ultra_early", 0.5),
    ("early",       0.8),
    ("exact",       1.0),
    ("late",        1.5),
]


def f(h):
    """Нелинейный рост цены от HLTB: линейно до PLATEAU_AFTER, потом логарифм."""
    h = float(h)
    if h <= PLATEAU_AFTER:
        return h
    return PLATEAU_AFTER + PLATEAU_COEF * math.log2(h / PLATEAU_AFTER)


def smooth_add(h):
    """Сглаживание для коротких игр."""
    h = float(h)
    if SMOOTH <= 0 or SMOOTH_HALF <= 0:
        return 0.0
    return SMOOTH * (1.0 - h / (h + SMOOTH_HALF))


def base_price(h, diff='нет', passed=0.31, score=75,
               tags=(), genres=(), year=2010):
    h = float(h)
    if h <= 0:
        return 5.0
    sq = math.sqrt(h)

    p = 10.6 + 6.17 * f(h)
    if h >= 10:
        p -= 5.70 * sq

    p += DIFF.get(diff, DIFF['нет'])

    passed = min(0.5, max(0.15, float(passed)))
    p -= 1.55 * sq * (passed - 0.31)

    score = float(score)
    if score > 75:
        p -= 0.26 * sq * ((score - 75) / 10.0)

    tags = set(t.lower() for t in tags)
    if tags & {'platform', 'puzzle', 'side', 'point-and-click'}:
        p += 0.98 * sq
    if tags & {'strategy', 'tactical', 'turn-based'}:
        p += 1.36 * sq

    genres = set(g.lower() for g in genres)
    if genres == {'action', 'adventure'}:
        p -= 0.53 * sq

    year = int(year)
    if year > 2010:
        p -= 0.34 * sq * ((year - 2010) / 10.0)

    if 'platform' in tags:
        p += 1.34
    if 'side' in tags:
        p -= 1.59

    p = max(5.0, p)
    p = max(p, 10.0 + 2.0 * h)   # пол для коротких
    p += smooth_add(h)           # сглаживание
    return p


def speed_multiplier(s, t, h):
    """M — процент от стартовой цены. При T == S -> M = M_BASE (100)."""
    s = float(s); t = float(t); h = float(h)
    if t <= 0:
        return CAP
    base = 120.0 if h < 5 else M_BASE
    ratio = s / t
    m = base + M_SLOPE * math.log2(ratio)
    if ratio > FAST_CAP_RATIO:
        m = base + M_SLOPE * math.log2(FAST_CAP_RATIO) \
            + (ratio - FAST_CAP_RATIO) * 1.5
    return max(M_MIN, min(M_MAX, m))


def crowns(h, s, t, **game):
    p = base_price(h, **game)
    m = speed_multiplier(s, t, h)
    k = p * (m / 100.0)
    if h < 5:
        k = max(k, p)
    k = round(k)
    return max(MIN, min(CAP, k))


def drop_penalty(h, **game):
    p = base_price(h, **game)
    return -math.ceil(p * 0.5)


# name, hltb, sprint_eta, diff, passed, score, tags, genres, year
GAMES = [
    ("Minecraft",                      75.0,  6.25, "Easy",   0.50, 80, (),                                  (),                        2011),
    ("Balatro",                         7.77, 3.22, "Normal", 0.45, 90, (),                                  (),                        2024),
    ("Slay the Spire",                 12.47, 2.50, "Tough",  0.40, 89, ("strategy", "turn-based"),          ("Strategy",),             2019),
    ("The Elder Scrolls IV: Oblivion", 27.62,12.70, "Normal", 0.35, 82, (),                                  ("Action", "Adventure"),   2006),
    ("The Elder Scrolls III: Morrowind",43.4, 9.00, "Normal", 0.30, 80, (),                                  ("Action", "Adventure"),   2002),
    ("Zombotron",                       6.47, 2.50, "Easy",   0.25, 70, ("platform", "side"),                ("Action",),               2019),
    ("Divinity II: Developer's Cut",   29.53,13.50, "Tough",  0.28, 78, (),                                  ("Action", "Adventure"),   2009),
    ("Getting Over It",                 6.27, 1.50, "Tough",  0.30, 76, ("platform",),                       ("Action",),               2017),
    ("Toy Story 2",                     1.53, 0.75, "Easy",   0.40, 78, ("platform",),                       ("Platformer",),           1999),
    ("Quake III Arena",                 5.07, 1.50, "Normal", 0.35, 82, (),                                  ("Action",),               1999),
    ("Silent Hill: Townfall",          13.45, 5.00, "Normal", 0.20, 75, (),                                  ("Adventure",),            2025),
    ("Celeste",                         7.0,  2.00, "Tough",  0.45, 91, ("platform", "side"),                ("Platformer",),           2018),
    ("Hollow Knight",                  27.0,  8.00, "Tough",  0.40, 90, ("platform", "side"),                ("Metroidvania",),         2017),
    ("Portal",                          3.0,  0.75, "Easy",   0.50, 90, ("puzzle",),                         ("Puzzle",),               2007),
    ("Portal 2",                        8.0,  2.50, "Easy",   0.50, 90, ("puzzle",),                         ("Puzzle",),               2011),
    ("The Witcher 3",                  51.0, 20.00, "Normal", 0.35, 92, (),                                  ("Action", "Adventure"),   2015),
    ("Dark Souls",                     49.0, 18.00, "Brutal", 0.30, 89, (),                                  ("Action", "Adventure"),   2011),
    ("DOOM (2016)",                    11.5,  4.50, "Normal", 0.45, 87, (),                                  ("Action",),               2016),
    ("Stardew Valley",                 52.0, 20.00, "Easy",   0.30, 89, ("strategy",),                       ("Simulation",),           2016),
    ("Undertale",                       6.5,  2.00, "Normal", 0.50, 92, (),                                  ("Adventure",),            2015),
]


def fmt_h(hours):
    total = int(round(hours * 60))
    return f"{total // 60}:{total % 60:02d}"


def main():
    header = f"{'Игра':34} {'HLTB':>6} {'S':>6} {'P':>6} | "
    header += " | ".join(f"{name:>14}" for name, _ in VARIANTS)
    print(header)
    print("-" * len(header))

    for (name, h, s, diff, passed, score, tags, genres, year) in GAMES:
        game = dict(diff=diff, passed=passed, score=score,
                    tags=tags, genres=genres, year=year)
        p = base_price(h, **game)
        row = f"{name[:34]:34} {fmt_h(h):>6} {fmt_h(s):>6} {p:6.1f} | "
        cells = []
        for _, mult in VARIANTS:
            t = s * mult
            k = crowns(h, s, t, **game)
            cells.append(f"{k:4d} ({fmt_h(t)})")
        row += " | ".join(f"{c:>14}" for c in cells)
        print(row)

    print()
    print(f"SMOOTH={SMOOTH}, SMOOTH_HALF={SMOOTH_HALF}, PLATEAU_AFTER={PLATEAU_AFTER}, PLATEAU_COEF={PLATEAU_COEF}")
    print("exact = S -> M = M_BASE -> K ≈ P (кап 200)")
    print()
    print("Дроп (50% стартовой цены вверх):")
    for (name, h, s, diff, passed, score, tags, genres, year) in GAMES[:5]:
        game = dict(diff=diff, passed=passed, score=score,
                    tags=tags, genres=genres, year=year)
        print(f"  {name[:34]:34} P={base_price(h, **game):6.1f}  drop={drop_penalty(h, **game)}")


if __name__ == "__main__":
    main()