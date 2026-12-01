"""Generate independent UTC-to-wall fixtures with Python's system IANA tzdb."""
import json
import sys
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

zones = ["Asia/Karachi", "Asia/Kathmandu", "Asia/Kolkata", "Asia/Riyadh", "Asia/Tokyo", "America/New_York", "America/Los_Angeles", "America/St_Johns", "America/Sao_Paulo", "America/Phoenix", "Europe/London", "Europe/Paris", "Africa/Casablanca", "Africa/Johannesburg", "Australia/Lord_Howe", "Australia/Adelaide", "Pacific/Kiritimati", "Pacific/Apia", "Pacific/Auckland", "Antarctica/Troll"]
instants = [datetime(year, month, day, hour, 17, 39, 123000, tzinfo=timezone.utc) for year in [1975, 1995, 2012, 2024] for month, day in [(1, 15), (3, 10), (6, 21), (11, 3)] for hour in [0, 12]]
rows = []
for name in zones:
    zone = ZoneInfo(name)
    for instant in instants:
        wall = instant.astimezone(zone)
        rows.append({"zone": name, "epochMs": int(instant.timestamp() * 1000), "wall": {"year": wall.year, "month": wall.month, "day": wall.day, "hour": wall.hour, "minute": wall.minute, "second": wall.second, "millisecond": wall.microsecond // 1000}, "offsetSeconds": int(wall.utcoffset().total_seconds())})
with open(sys.argv[1], "w", encoding="utf-8") as out:
    json.dump(rows, out, indent=2)
