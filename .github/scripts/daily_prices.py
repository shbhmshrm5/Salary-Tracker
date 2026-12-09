"""Download the latest NSE closing prices (BSE if NSE fails) and write prices.json.

Output: {"date": "YYYY-MM-DD", "source": "NSE", "p": [[symbol, isin, close], ...]}
Public market data only. Used by the Networth app to update stock values once a day.
"""
import csv, datetime, io, json, sys, urllib.request, zipfile

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept": "*/*", "Referer": "https://www.nseindia.com/"}

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()

def rows_from(data):
    if data[:2] == b"PK":
        z = zipfile.ZipFile(io.BytesIO(data))
        data = z.read(z.namelist()[0])
    return list(csv.DictReader(io.StringIO(data.decode("utf-8", "replace"))))

def nse(day):
    return rows_from(get(f"https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_{day:%Y%m%d}_F_0000.csv.zip"))

def bse(day):
    return rows_from(get(f"https://www.bseindia.com/download/BhavCopy/Equity/BhavCopy_BSE_CM_0_0_0_{day:%Y%m%d}_F_0000.CSV"))

def pick(rows):
    out = {}
    for r in rows:
        r = {k.strip(): (v or "").strip() for k, v in r.items() if k}
        sym, isin, close = r.get("TckrSymb"), r.get("ISIN"), r.get("ClsPric")
        series = r.get("SctySrs", "")
        if not sym or not close:
            continue
        try:
            price = round(float(close), 2)
        except ValueError:
            continue
        # Prefer the normal equity series when a symbol trades in several.
        if sym in out and series not in ("EQ", "A", "B"):
            continue
        out[sym] = [sym, isin, price]
    return list(out.values())

def main():
    today = datetime.datetime.utcnow() + datetime.timedelta(hours=5, minutes=30)
    errors = []
    for back in range(0, 8):
        day = (today - datetime.timedelta(days=back)).date()
        if day.weekday() >= 5:
            continue
        for name, fn in (("NSE", nse), ("BSE", bse)):
            try:
                p = pick(fn(day))
            except Exception as e:  # holiday, not out yet, or blocked
                errors.append(f"{name} {day}: {e}")
                continue
            if len(p) > 500:
                json.dump({"date": day.isoformat(), "source": name, "p": sorted(p)}, open("prices.json", "w"), separators=(",", ":"))
                print(f"{name} {day}: {len(p)} prices")
                return 0
            errors.append(f"{name} {day}: only {len(p)} rows")
    print("\n".join(errors), file=sys.stderr)
    return 1

if __name__ == "__main__":
    sys.exit(main())
