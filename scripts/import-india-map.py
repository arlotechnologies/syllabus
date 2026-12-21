"""Refresh public Organization records from a Firecrawl URL inventory."""
import concurrent.futures
import json
import re
import sys
import urllib.request
from pathlib import Path

target = Path("src/components/startup-map/india.json")
records = json.loads(target.read_text("utf8")) if target.exists() else {}

def read_profile(url):
    with urllib.request.urlopen(url, timeout=20) as response:
        html = response.read().decode()
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        obj = json.loads(block)
        if obj.get("@type") != "Organization":
            continue
        addr = obj.get("address", {})
        geo = obj.get("location", {}).get("geo", {})
        site = next((s for s in obj.get("sameAs", []) if s.startswith("https://")), "")
        lat, lng = geo.get("latitude"), geo.get("longitude")
        pin = [lat, lng] if isinstance(lat, (float,int)) and isinstance(lng, (float,int)) and 6 < lat < 38 and 68 < lng < 98 else None
        return dict(name=obj["name"], city=addr["addressLocality"], area=addr.get("streetAddress") or addr["addressLocality"], sector=obj.get("knowsAbout") or "Other industries", website=site, position=pin, source=url)
    raise ValueError("Missing organization")

urls = json.loads(Path(sys.argv[1]).read_text("utf-8-sig"))
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
    tasks = {pool.submit(read_profile, url):url for url in urls if url not in records}
    for i, future in enumerate(concurrent.futures.as_completed(tasks)):
        url = tasks[future]
        try:
            records[url] = future.result()
        except Exception as error:
            print(url, type(error).__name__, flush=True)
        if i % 50 == 0:
            target.write_text(json.dumps(records, sort_keys=True, ensure_ascii=False), "utf8")
target.write_text(json.dumps(records, sort_keys=True, ensure_ascii=False), "utf8")
