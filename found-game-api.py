import os
import csv
import time
import requests
from urllib.parse import quote
from howlongtobeatpy import HowLongToBeat

SGDB_KEY = "82d8913d306f99d8d372fe1821e56c95"
RAWG_KEY = "017cdb531c2544e9a339fc4e2e2f6046"
CSV_PATH = "games.csv"
HEPEGA_PROXY = "https://nasral-calc.mikl.workers.dev/api/hepega"

FIELDS = [
    "name",
    "image_url",
    "hltb_url",
    "main_hours",
    "S",
    "difficulty",
    "passed",
    "source_download",
    "tags",
    "genres",
    "platforms",
]


def get_steam_capsule(title):
    try:
        r = requests.get(
            "https://store.steampowered.com/api/storesearch/",
            params={"term": title, "cc": "us", "l": "en"},
            timeout=15,
        )
        r.raise_for_status()
        items = (r.json().get("items") or [])
        if not items:
            return ""
        appid = items[0].get("id")
        if not appid:
            return ""
        return (
            f"https://shared.cloudflare.steamstatic.com/store_item_assets/"
            f"steam/apps/{appid}/library_600x900.jpg"
        )
    except Exception:
        return ""


def get_sgdb_image(title):
    headers = {"Authorization": f"Bearer {SGDB_KEY}"}
    try:
        r = requests.get(
            f"https://www.steamgriddb.com/api/v2/search/autocomplete/{quote(title)}",
            headers=headers,
            timeout=15,
        )
        r.raise_for_status()
        data = r.json()
        if not data.get("success") or not data.get("data"):
            return ""
        game_id = data["data"][0]["id"]

        r2 = requests.get(
            f"https://www.steamgriddb.com/api/v2/grids/game/{game_id}",
            params={"dimensions": "600x900"},
            headers=headers,
            timeout=15,
        )
        r2.raise_for_status()
        d2 = r2.json()
        if not d2.get("success") or not d2.get("data"):
            return ""

        grids = [
            g for g in d2["data"]
            if g.get("style") in ("alternate", "material")
            and g.get("nsfw") is not True
        ]
        if not grids:
            return ""
        grids.sort(key=lambda g: g.get("score", 0), reverse=True)
        return grids[0].get("url", "")
    except Exception:
        return ""


def get_hltb(title):
    results = HowLongToBeat().search(title)
    if not results:
        return None
    best = max(results, key=lambda e: e.similarity)

    count_comp = int(getattr(best, "count_comp", 0) or 0)
    main_count = int(getattr(best, "comp_main_count", 0) or 0)
    passed = (main_count / count_comp) if (count_comp > 0 and main_count > 0) else 0.31

    rushed = ""
    jc = getattr(best, "json_content", None) or {}
    for key in ("comp_main_rushed", "rushed_hours", "rushed"):
        v = jc.get(key)
        if v:
            try:
                rushed = round(float(v) / 3600.0, 2)
            except (TypeError, ValueError):
                rushed = ""
            break

    return {
        "name": best.game_name,
        "hltb_url": f"https://howlongtobeat.com/game/{best.game_id}",
        "main_hours": best.main_story,
        "S": rushed,
        "passed": round(passed, 4),
    }


def get_rawg(title):
    r = requests.get(
        "https://api.rawg.io/api/games",
        params={"key": RAWG_KEY, "search": title, "page_size": 1},
        timeout=15,
    )
    r.raise_for_status()
    data = r.json()
    if not data.get("results"):
        return None

    slug = data["results"][0]["slug"]
    r2 = requests.get(
        f"https://api.rawg.io/api/games/{slug}",
        params={"key": RAWG_KEY},
        timeout=15,
    )
    r2.raise_for_status()
    d = r2.json()

    return {
        "genres": ";".join(g["name"] for g in d.get("genres", [])),
        "tags": ";".join(t["name"] for t in d.get("tags", [])),
        "platforms": ";".join(p["platform"]["name"] for p in d.get("platforms", [])),
    }


def get_hepega_difficulty(name, year=None, h=None):
    params = {"name": name}
    if year:
        params["year"] = year
    if h:
        params["h"] = h
    r = requests.get(HEPEGA_PROXY, params=params, timeout=10)
    r.raise_for_status()
    data = r.json()
    val = data.get("difficulty") or data.get("label") or ""
    val = str(val).strip().capitalize()
    if val not in ("Easy", "Normal", "Tough", "Brutal"):
        return ""
    return val


def lookup(title):
    out = {
        "S": "",
        "source_download": "",
    }

    hltb = get_hltb(title)
    if hltb:
        out.update(hltb)

    rawg = get_rawg(title)
    if rawg:
        out.update(rawg)

    name = out.get("name") or title

    image = get_steam_capsule(name)
    if not image:
        image = get_sgdb_image(name)
    out["image_url"] = image

    try:
        out["difficulty"] = get_hepega_difficulty(name, None, out.get("main_hours"))
    except Exception:
        out["difficulty"] = ""

    if "passed" not in out:
        out["passed"] = 0.31

    return out


def append_csv(row):
    file_exists = os.path.isfile(CSV_PATH) and os.path.getsize(CSV_PATH) > 0
    with open(CSV_PATH, "a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        if not file_exists:
            w.writeheader()
        w.writerow({k: row.get(k, "") for k in FIELDS})


def main():
    print("Вводи название игры. 'q' — выход.\n")
    while True:
        title = input("Игра: ").strip()
        if not title:
            continue
        if title.lower() in ("q", "quit", "exit"):
            break

        row = lookup(title)
        append_csv(row)

        print(f"  name:            {row.get('name')}")
        print(f"  image:           {row.get('image_url')}")
        print(f"  hltb_url:        {row.get('hltb_url')}")
        print(f"  main:            {row.get('main_hours')} ч")
        print(f"  S:               {row.get('S')}")
        print(f"  difficulty:      {row.get('difficulty') or '—'}")
        print(f"  passed:          {row.get('passed')}")
        print(f"  source_download: {row.get('source_download')}")
        print(f"  tags:            {row.get('tags')}")
        print(f"  genres:          {row.get('genres')}")
        print(f"  platforms:       {row.get('platforms')}")
        print()

        time.sleep(0.5)

    print(f"Готово. Файл: {CSV_PATH}")


if __name__ == "__main__":
    main()