"""Network-free acquisition tests; synthetic ZIP contents, not real geography."""
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
from unittest.mock import patch
import zipfile

module_path = Path(__file__).resolve().parents[2] / 'scripts/geography/acquire.py'
spec = importlib.util.spec_from_file_location('acquire', module_path)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
checks = 0


def check(condition):
    global checks
    assert condition
    checks += 1


def archive(name, content):
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr(name, content)
    return stream.getvalue()


def run(payload, name, spec, capture=False, fails=False):
    global checks
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        with patch.object(module.urllib.request, 'urlopen', return_value=io.BytesIO(payload)):
            try:
                result = module.acquire(spec, root, name, capture)
            except (ValueError, zipfile.BadZipFile):
                check(fails)
                check(not (root / ('boundaries.json' if name == 'boundaries' else 'cities.txt')).exists())
                check(not (root / (name + '.zip')).exists())
                return
            check(not fails)
            check(result['sourceSha256'] == hashlib.sha256(payload).hexdigest())
            output = root / ('boundaries.json' if name == 'boundaries' else 'cities.txt')
            check(result['inputSha256'] == hashlib.sha256(output.read_bytes()).hexdigest())
            check(result['archiveBytes'] == len(payload))
            check(result['version'] is not None)
            check(not (root / 'escape.geojson').exists())


b = archive('../escape.geojson', b'{"type":"FeatureCollection","features":[]}')
s = {'source':'https://fixture.invalid/data.zip','license':'ODbL-1.0','version':'fixture','sourceSha256':hashlib.sha256(b).hexdigest(),'archiveBytes':len(b)}
run(b,'boundaries',s)
run(b,'boundaries',dict(s,sourceSha256='0'*64),fails=True)
run(b,'boundaries',dict(s,archiveBytes=len(b)+1),fails=True)
run(b,'boundaries',dict(s,sourceSha256=None),fails=True)
c = archive('cities500.txt',b'fixture')
run(c,'cities',{'source':'https://fixture.invalid/cities.zip','license':'CC-BY-4.0','version':None,'sourceSha256':None},capture=True)
run(archive('wrong.txt',b'fixture'),'cities',{'source':'https://fixture.invalid/cities.zip','license':'CC-BY-4.0','version':None,'sourceSha256':None},capture=True,fails=True)
# A reviewed snapshot can be replayed entirely offline and never re-dated.
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    original = root / 'snapshot.zip'
    original.write_bytes(b)
    target = root / 'replay'
    target.mkdir()
    with patch.object(module.urllib.request, 'urlopen', side_effect=AssertionError('Network forbidden')):
        result = module.acquire(s, target, 'boundaries', False, original)
        check(result['version'] == 'fixture')
        check(result['sourceSha256'] == s['sourceSha256'])
        check((target / 'boundaries.zip').read_bytes() == b)
        try:
            module.acquire(s, target, 'boundaries', False, original)
        except FileExistsError:
            check((target / 'boundaries.zip').read_bytes() == b)
            check((target / 'boundaries.json').exists())
        else:
            raise AssertionError('Existing snapshot overwritten')
        try:
            module.acquire(dict(s, sourceSha256=None), target, 'boundaries', True, original)
        except ValueError:
            check(True)
        else:
            raise AssertionError('Unpinned replay accepted')
        try:
            module.acquire(dict(s, version=None), target, 'boundaries', False, original)
        except ValueError:
            check(True)
        else:
            raise AssertionError('Unversioned replay accepted')
        fresh = root / 'fresh'
        fresh.mkdir()
        original.write_bytes(b + b'tampered')
        try:
            module.acquire(s, fresh, 'boundaries', False, original)
        except ValueError:
            check(not list(fresh.iterdir()))
        else:
            raise AssertionError('Tampered replay accepted')
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    # Check bounded copying and cleanup when the archive exceeds the local budget.
    with patch.object(module, 'LIMIT', 16), patch.object(module.urllib.request, 'urlopen', return_value=io.BytesIO(b)):
        try:
            module.acquire(s, root, 'boundaries', False)
        except ValueError:
            check(not list(root.iterdir()))
        else:
            raise AssertionError('Oversized archive accepted')
print(json.dumps({'checks':checks,'fixtureOnly':True}))
