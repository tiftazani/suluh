"""Menulis unduhan.json dari GitHub Releases: versi, ukuran, jumlah unduhan APK, dan jumlah total per hari.

Tombol unduh di semua halaman ikut diarahkan ke APK rilis terbaru, karena nama berkasnya memuat versi.
"""
import datetime
import json
import os
import re
import urllib.request
from pathlib import Path

berkas = Path("unduhan.json")
harian = json.loads(berkas.read_text())["harian"] if berkas.exists() else {}
minta = urllib.request.Request(
    f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/releases?per_page=100",
    headers={"Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}"},
)
rilis = []
for r in json.load(urllib.request.urlopen(minta)):
    apk = [a for a in r["assets"] if a["name"].endswith(".apk")]
    if apk and not r["draft"]:
        rilis.append({
            "versi": r["tag_name"].removeprefix("v"),
            "tanggal": r["published_at"],
            "berkas": apk[0]["browser_download_url"],
            "ukuran": apk[0]["size"],
            "unduhan": sum(a["download_count"] for a in apk),
        })
if rilis:
    harian[datetime.date.today().isoformat()] = sum(r["unduhan"] for r in rilis)
berkas.write_text(json.dumps({"rilis": rilis, "harian": harian}, indent=1) + "\n")
if rilis:
    for halaman in Path().glob("**/index.html"):
        halaman.write_text(re.sub(r'(?<=href=")https://github\.com/[^"]+\.apk', rilis[0]["berkas"], halaman.read_text()))
