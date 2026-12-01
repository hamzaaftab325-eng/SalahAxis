"""Read explicitly licensed candidate tables, without distributing their text."""
import hashlib
import json
import re
import unicodedata
import urllib.request
from html.parser import HTMLParser
from pathlib import Path
import sys


SOURCES = [
    {
        "id": "numroq",
        "url": "https://numroq.com/reference/99-names-of-allah",
        "license": "CC-BY-4.0",
        "license_marker": r"creative\s+commons\s+by\s*4\.0|creativecommons\.org/licenses/by/4\.0",
        "attribution": "NumroQ, The 99 Names of Allah (2026)",
    },
    {
        "id": "wikipedia",
        "url": "https://en.wikipedia.org/w/index.php?title=Names_of_God_in_Islam&oldid=1364101871",
        "license": "CC-BY-SA-4.0",
        "license_marker": r"creative\s+commons\s+attribution-sharealike\s*4\.0|creativecommons\.org/licenses/by-sa/4\.0",
        "attribution": "Wikipedia contributors, Names of God in Islam, revision 1364101871",
    },
]


class Tables(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.depth = 0
        self.tables = []
        self.rows = None
        self.row = None
        self.cell = None
        self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "sup"):
            self.hidden += 1
        if tag == "table":
            self.depth += 1
            if self.depth == 1:
                self.rows = []
        if self.depth != 1:
            return
        if tag == "tr":
            self.row = []
        if tag in ("td", "th") and self.row is not None:
            self.cell = []
        if tag == "br" and self.cell is not None:
            self.cell.append(" ")

    def handle_endtag(self, tag):
        if tag in ("script", "style", "sup"):
            self.hidden = max(0, self.hidden - 1)
        if self.depth == 1:
            if tag in ("td", "th") and self.cell is not None:
                self.row.append(" ".join("".join(self.cell).split()))
                self.cell = None
            if tag == "tr" and self.row is not None:
                self.rows.append(self.row)
                self.row = None
            if tag == "table":
                self.tables.append(self.rows)
                self.rows = None
        if tag == "table":
            self.depth = max(0, self.depth - 1)

    def handle_data(self, data):
        if self.depth == 1 and self.cell is not None and not self.hidden:
            self.cell.append(data)


def arabic_key(text):
    text = unicodedata.normalize("NFD", text)
    return "".join(c for c in text if not unicodedata.category(c).startswith("M")).replace("ـ", "").replace("ٱ", "ا")


def get_report(source):
    result = {**source, "status": "unavailable", "approved": False}
    try:
        request = urllib.request.Request(
            source["url"],
            headers={
                "User-Agent": "SalahAxis/0.6 content research (https://github.com/hamzaaftab325-eng/SalahAxis)",
                "Accept": "text/html",
            },
        )
        with urllib.request.urlopen(request, timeout=35) as response:
            raw = response.read(4 * 1024 * 1024 + 1)
            result["resolvedUrl"] = response.geturl()
        if len(raw) > 4 * 1024 * 1024:
            raise ValueError("Source exceeds research size limit")
        html = raw.decode("utf-8", errors="strict")
        result["sourceSha256"] = hashlib.sha256(raw).hexdigest()
        result["licenseMarkerFound"] = bool(
            re.search(source["license_marker"], html, flags=re.IGNORECASE)
        )
        parser = Tables()
        parser.feed(html)
        candidates = []
        for table in parser.tables:
            records = []
            for row in table:
                if len(row) < 4 or not re.fullmatch(r"[0-9]{1,2}", row[0]):
                    continue
                number = int(row[0])
                if not re.search(r"[\u0600-\u06ff]", row[1]):
                    continue
                records.append(
                    {
                        "number": number,
                        "arabic": unicodedata.normalize("NFC", row[1]),
                        "transliteration": unicodedata.normalize("NFC", row[2]),
                        "meaningEn": unicodedata.normalize("NFC", row[3]),
                    }
                )
            if records:
                candidates.append(records)
        result["candidateTableCounts"] = [len(rows) for rows in candidates]
        valid = [rows for rows in candidates if [r["number"] for r in rows] == list(range(1, 100))]
        if len(valid) != 1:
            raise ValueError("Expected exactly one table numbered 1–99")
        records = valid[0]
        issues = []
        seen = {}
        for r in records:
            n = r["number"]
            for field in ("arabic", "transliteration", "meaningEn"):
                value = r[field]
                if not value or any(unicodedata.category(c) in ("Cc", "Cf") for c in value):
                    issues.append({"number": n, "field": field, "issue": "blank-or-control"})
            key = arabic_key(r["arabic"])
            if key in seen:
                issues.append({"number": n, "issue": "duplicate-arabic", "other": seen[key]})
            seen[key] = n
        result["records"] = len(records)
        result["uniqueArabic"] = len(seen)
        result["issues"] = issues
        canonical = json.dumps(records, ensure_ascii=False, separators=(",", ":")).encode()
        result["candidateSha256"] = hashlib.sha256(canonical).hexdigest()
        result["candidateBytes"] = len(canonical)
        result["status"] = (
            "structural-pass-review-required"
            if result["licenseMarkerFound"] and not issues
            else "review-required"
        )
        if source["id"] == "numroq" and result["status"] == "structural-pass-review-required":
            pin = json.loads(Path("docs/phase-06-content-evidence.json").read_text())["names"]["preferredCandidate"]
            if result["candidateSha256"] != pin["candidateSha256"] or len(canonical) != pin["bytes"]:
                raise ValueError("Preferred candidate snapshot changed")
            # Research runner only. Never upload this file or add to the runtime.
            Path("/tmp/numroq-names.json").write_bytes(canonical)
        result["scope"] = "text only; no images, audio, numerology or claims of religious approval"
    except Exception as error:
        result["error"] = type(error).__name__ + ": " + str(error)[:240]
    return result


def main():
    report = {"sources": [get_report(source) for source in SOURCES], "approval": "pending"}
    print(json.dumps(report, indent=2, ensure_ascii=False))
    Path(sys.argv[1]).write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
