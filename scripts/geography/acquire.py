"""Build-time only. Verify official archives and support immutable offline replay."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import urllib.request
import zipfile
from datetime import datetime, timezone

LIMIT = 768 * 1024 * 1024
NAMES = ('boundaries', 'cities')


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def copy_bounded(stream, target, limit):
    total = 0
    while chunk := stream.read(1024 * 1024):
        total += len(chunk)
        if total > limit:
            raise ValueError('Input exceeds size budget')
        target.write(chunk)
    return total


def acquire(spec, root, name, capture, archived=None):
    if name not in NAMES:
        raise ValueError('Unknown source')
    pinned = spec.get('sourceSha256')
    if not pinned and not capture:
        raise ValueError('Unpinned source: capture first, then review')
    if archived is not None and (not pinned or not spec.get('version')):
        raise ValueError('Offline replay requires a reviewed checksum and version')
    archive = root / (name + '.zip')
    suffix = '.json' if name == 'boundaries' else '.txt'
    output = root / (name + suffix)
    # Never remove preexisting files, including those created by another process.
    created = []
    try:
        if archived is not None:
            response = archived.open('rb')
        else:
            request = urllib.request.Request(spec['source'], headers={'User-Agent': 'SalahAxis-geography-build/0.4'})
            response = urllib.request.urlopen(request, timeout=90)
        with response:
            with archive.open('xb') as target:
                created.append(archive)
                total = copy_bounded(response, target, LIMIT)
        sha = digest(archive)
        if spec.get('archiveBytes') is not None and total != spec['archiveBytes']:
            raise ValueError('Archive size mismatch')
        if pinned and sha != pinned:
            raise ValueError('Archive checksum mismatch')
        with zipfile.ZipFile(archive) as zipped:
            matches = [i for i in zipped.infolist() if not i.is_dir() and (i.filename.endswith(suffix) or (name == 'boundaries' and i.filename.endswith('.geojson')))]
            if name == 'cities':
                matches = [i for i in matches if i.filename == 'cities500.txt']
            if len(matches) != 1 or matches[0].file_size > LIMIT:
                raise ValueError('Unexpected archive content')
            with zipped.open(matches[0]) as stream, output.open('xb') as target:
                created.append(output)
                extracted = copy_bounded(stream, target, min(matches[0].file_size, LIMIT))
            if extracted != matches[0].file_size:
                raise ValueError('Extracted file size mismatch')
        return dict(spec, version=spec.get('version') or datetime.now(timezone.utc).strftime('%Y-%m-%d'), sourceSha256=sha, inputSha256=digest(output), archiveBytes=total)
    except BaseException:
        for path in reversed(created):
            path.unlink(missing_ok=True)
        raise


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output', type=Path)
    parser.add_argument('--lock', type=Path, default=Path(__file__).with_name('sources.json'))
    parser.add_argument('--capture-unpinned', action='store_true')
    parser.add_argument('--archives', type=Path, help='Replay reviewed boundaries.zip and cities.zip without network access')
    args = parser.parse_args()
    sources = json.loads(args.lock.read_text())
    if (not args.capture_unpinned or args.archives is not None) and any(not sources[name].get('sourceSha256') for name in NAMES):
        parser.error('Source lock is incomplete; capture into a new staging directory first')
    if args.archives is not None and args.capture_unpinned:
        parser.error('Offline replay must not capture unpinned sources')
    args.output.mkdir(parents=True, exist_ok=False)
    try:
        evidence = {name: acquire(sources[name], args.output, name, args.capture_unpinned, None if args.archives is None else args.archives / (name + '.zip')) for name in NAMES}
        (args.output / 'capture.json').write_text(json.dumps(evidence, indent=2) + '\n')
    except BaseException:
        shutil.rmtree(args.output)
        raise
