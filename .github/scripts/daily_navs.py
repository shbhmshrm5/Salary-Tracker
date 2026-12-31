"""Save the latest mutual fund NAVs from AMFI as navs.json.

Output: {"date": newest date, "dates": [newest first], "n": {scheme code: [NAV on each date, or null]},
         "i": {ISIN: scheme code}}
Keeps the last 10 days so that a SIP on a recent day can find its own NAV.
Public market data only. Used by the Networth app.
"""
import concurrent.futures, datetime, json, os, sys, urllib.request

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}
LATEST = ("https://portal.amfiindia.com/spages/NAVAll.txt", "https://www.amfiindia.com/spages/NAVAll.txt")
BY_DATE = "https://www.amfiindia.com/api/nav-history?query_type=all_for_date&from_date="
DAYS = 10

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45) as r:
        return r.read().decode("utf-8", "replace")

def nav(x):
    try:
        v = float(str(x).replace(",", ""))
    except ValueError:
        return None
    return v if v > 0 else None

def parse_latest(text):
    """Yield (code, isins, nav, date). Columns are found by name: AMFI has changed their order before."""
    lines = text.splitlines()
    head = [c.strip().lower() for c in lines[0].split(";")]
    ci, ni, di = head.index("scheme code"), head.index("net asset value"), head.index("date")
    ii = [i for i, c in enumerate(head) if "isin" in c]
    for line in lines[1:]:
        c = [x.strip() for x in line.split(";")]
        if len(c) != len(head) or not c[ci].isdigit():
            continue
        try:
            day = datetime.datetime.strptime(c[di], "%d-%b-%Y").date().isoformat()
        except ValueError:
            continue
        v = nav(c[ni])
        if v:
            yield c[ci], [c[i] for i in ii if c[i].startswith("INF")], v, day

def parse_day(text, day):
    for house in json.loads(text).get("data") or []:
        for scheme in house.get("schemes") or []:
            for r in scheme.get("navs") or []:
                v = nav(r.get("hNAV_Amt"))
                if v and r.get("SD_ID") and str(r.get("hNAV_Date", ""))[:10] == day:
                    yield str(r["SD_ID"]), v

def main(prev_path="", today=None):
    today = today or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=5, minutes=30)).date()
    since = (today - datetime.timedelta(days=DAYS)).isoformat()
    table, isin = {}, {}   # table: date -> {code: nav}
    if prev_path and os.path.exists(prev_path):
        old = json.load(open(prev_path))
        for k, d in enumerate(old["dates"]):
            if d >= since:
                table[d] = {c: v[k] for c, v in old["n"].items() if v[k]}
    rows = []
    for url in LATEST:
        try:
            rows = list(parse_latest(get(url)))
        except Exception as e:
            print(f"{url}: {e}", file=sys.stderr)
        if len(rows) > 5000:
            break
    recent = [r for r in rows if since <= r[3] <= today.isoformat()]
    if len(recent) < 3000:
        print(f"Only {len(recent)} recent NAVs, keeping the old file", file=sys.stderr)
        return 1
    # Working days we have little or nothing for: ask AMFI for that day (a holiday stays small, so stop asking after 3 days).
    need = []
    for back in range(1, DAYS + 1):
        day = today - datetime.timedelta(days=back)
        d = day.isoformat()
        if day.weekday() < 5 and not (d in table and (len(table[d]) > 3000 or back > 3)):
            need.append(d)
    def fetch(d):
        try:
            return d, dict(parse_day(get(BY_DATE + d), d)), ""
        except Exception as e:
            return d, {}, str(e)
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        for d, got, err in pool.map(fetch, need):
            if got:
                table.setdefault(d, {}).update(got)
            print(f"{d}: {len(got)} NAVs from history {err}")
    for code, isins, v, d in recent:
        table.setdefault(d, {})[code] = v
        for i in isins:
            isin[i] = code
    dates = sorted(table, reverse=True)
    codes = sorted({c for t in table.values() for c in t})
    out = {"date": dates[0], "dates": dates, "n": {c: [table[d].get(c) for d in dates] for c in codes}, "i": isin}
    json.dump(out, open("navs.json", "w"), separators=(",", ":"))
    print(f"{dates[0]}: {len(codes)} funds, days {', '.join(dates)}")
    return 0

if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:2]))
