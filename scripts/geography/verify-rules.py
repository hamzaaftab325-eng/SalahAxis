"""Compare every generated offset table and alias against unrestricted TZif / zoneinfo."""
import bisect
import datetime as dt
import json
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

data = json.loads(Path(sys.argv[1]).read_text())
root = Path(sys.argv[2]).resolve()
utc = dt.timezone.utc
assert data["version"] == "2026f"
monthly = [int(dt.datetime(y,m,1,tzinfo=utc).timestamp()) for y in range(1800,2101) for m in range(1,13)]
checks = 0
minimum_gap = None
for name, index in data["zones"].items():
    path = (root / name).resolve()
    assert path.is_relative_to(root)
    with path.open("rb") as stream:
        zone = ZoneInfo.from_file(stream, key=name)
    table = data["tables"][index]
    ts = table[1::2]
    offsets = table[::2]
    for left,right in zip(ts,ts[1:]):
        gap = right-left
        minimum_gap = gap if minimum_gap is None else min(minimum_gap,gap)
    sample = set(monthly)
    sample.update((data["start"], data["end"]-1))
    for transition in ts:
        sample.update((transition-1,transition,transition+1))
    for instant in sample:
        if data["start"] <= instant < data["end"]:
            actual = int(dt.datetime.fromtimestamp(instant,utc).astimezone(zone).utcoffset().total_seconds())
            expected = offsets[bisect.bisect_right(ts,instant)]
            assert actual == expected, (name, instant, actual, expected)
            checks += 1
with (root/"America/Havana").open("rb") as stream:
    cuba=ZoneInfo.from_file(stream)
assert int(dt.datetime(2026,12,1,12,tzinfo=utc).astimezone(cuba).utcoffset().total_seconds()) == -14400
print(json.dumps({"version":data["version"],"zones":len(data["zones"]),"checks":checks,"minimumOffsetTransitionGapSeconds":minimum_gap,"cuba2026f":"passed","reference":"unrestricted TZif via Python zoneinfo; same pinned IANA source"},indent=2))
