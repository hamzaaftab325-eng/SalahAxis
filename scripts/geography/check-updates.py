"""Read-only upstream check, no automatic publication or source-lock edits."""
import json
import os
from pathlib import Path
import urllib.request

lock = json.loads(Path(__file__).with_name('sources.json').read_text())
headers = {'Accept':'application/vnd.github+json','User-Agent':'SalahAxis-dataset-review'}
token = os.environ.get('GITHUB_TOKEN')
if token:
    headers['Authorization'] = 'Bearer ' + token
# Token is scoped to the GitHub metadata request, never sent to GeoNames.
with urllib.request.urlopen(urllib.request.Request('https://api.github.com/repos/evansiroky/timezone-boundary-builder/releases/latest', headers=headers), timeout=30) as response:
    latest = json.load(response)
with urllib.request.urlopen(urllib.request.Request(lock['cities']['source'], method='HEAD', headers={'User-Agent':'SalahAxis-dataset-review'}), timeout=30) as response:
    city_headers = dict(response.headers.items())
print(json.dumps({'timezonePinned': lock['boundaries']['version'], 'timezoneLatest': latest['tag_name'], 'timezoneUpdateAvailable': latest['tag_name'] != lock['boundaries']['version'], 'citySourceLastModified': next((v for k,v in city_headers.items() if k.lower()=='last-modified'), None), 'cityPinnedSnapshot':lock['cities']['version'], 'note':'Metadata only; city source must be acquired and hashed before comparison. No updates applied.'}, indent=2))
