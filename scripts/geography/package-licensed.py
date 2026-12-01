"""Prepare separate licensed candidate archives; never publishes anything."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[2]
LIMIT = 64 * 1024 * 1024
SPECS = {
    "boundaries": ("ODbL-1.0", "boundary-data.md", "odbl"),
    "cities": ("CC-BY-4.0", "city-data.md", "cc-by"),
}


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def write_member(archive, name, content):
    item = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
    item.compress_type = zipfile.ZIP_STORED if name.endswith(".gz") else zipfile.ZIP_DEFLATED
    item.external_attr = 0o100644 << 16
    archive.writestr(item, content)


def package(kind, source_dir, dataset_dir, out, lock, report):
    license_id, notice_name, suffix = SPECS[kind]
    source = lock[kind]
    original = source_dir / (kind + ".zip")
    require(source["license"] == license_id, "Wrong source license")
    require(digest(original) == source["sourceSha256"], "Wrong source archive")
    require(original.stat().st_size == source["archiveBytes"], "Wrong archive length")
    folder = dataset_dir / kind
    manifest_path = folder / "manifest.json"
    require(digest(manifest_path) == report["manifestHashes"][kind], "Wrong manifest hash")
    manifest = json.loads(manifest_path.read_text())
    require(manifest["kind"] == kind, "Wrong manifest type")
    for field in ("version", "source", "license", "sourceSha256"):
        require(manifest["source"][field] == source[field], "Wrong manifest provenance")
    expected = {"manifest.json"} | {key + ".json.gz" for key in manifest["shards"]}
    require({p.name for p in folder.iterdir()} == expected, "Unexpected dataset files")
    target = out / f"salahaxis-{kind}-{suffix}.zip"
    notice = (ROOT / "licenses" / notice_name).read_bytes()
    upstream_notices = []
    with zipfile.ZipFile(target, "x") as archive:
        write_member(archive, "NOTICE.md", notice)
        write_member(archive, "source.json", (json.dumps(source, indent=2) + "\n").encode())
        write_member(archive, f"{kind}/manifest.json", manifest_path.read_bytes())
        with zipfile.ZipFile(original) as upstream:
            for index, item in enumerate(upstream.infolist()):
                leaf = Path(item.filename).name
                if item.is_dir() or not any(key in leaf.lower() for key in ("license", "licence", "copyright", "notice", "readme", "attribution")):
                    continue
                require(item.file_size <= 2 * 1024 * 1024, "Oversized source notice")
                name = f"upstream-notices/{index:03d}.txt"
                write_member(archive, name, upstream.read(item))
                upstream_notices.append({"original": item.filename, "included": name})
        write_member(archive, "upstream-notices.json", (json.dumps(upstream_notices, indent=2) + "\n").encode())
        for key, metadata in sorted(manifest["shards"].items()):
            require(key.isascii() and key.isalnum(), "Invalid shard key")
            shard = folder / (key + ".json.gz")
            require(shard.stat().st_size <= LIMIT, "Oversized compressed shard")
            with gzip.open(shard, "rb") as stream:
                raw = stream.read(LIMIT + 1)
            require(len(raw) <= LIMIT and len(raw) == metadata["bytes"], "Invalid shard length")
            require(hashlib.sha256(raw).hexdigest() == metadata["sha256"], "Invalid shard digest")
            write_member(archive, f"{kind}/{shard.name}", shard.read_bytes())
    with zipfile.ZipFile(target) as archive:
        require(archive.testzip() is None, "Corrupt output archive")
    return {
        "file": target.name,
        "license": license_id,
        "sha256": digest(target),
        "bytes": target.stat().st_size,
        "manifestSha256": digest(manifest_path),
        "sourceSha256": source["sourceSha256"],
        "shards": len(manifest["shards"]),
        "upstreamNotices": upstream_notices,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("dataset", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    lock = json.loads((ROOT / "scripts/geography/sources.json").read_text())
    report = json.loads((args.dataset / "candidate-report.json").read_text())
    args.output.mkdir(parents=True, exist_ok=False)
    try:
        evidence = {kind: package(kind, args.source, args.dataset, args.output, lock, report) for kind in SPECS}
        evidence["status"] = "licensed-candidate-not-publicly-released"
        # Retain the exact mutable source snapshot as separate candidate evidence.
        city_source = args.source / "cities.zip"
        shutil.copyfile(city_source, args.output / "geonames-cities500-source.zip")
        evidence["citySourceSnapshot"] = {"file": "geonames-cities500-source.zip", "sha256": digest(city_source)}
        result = json.dumps(evidence, indent=2) + "\n"
        (args.output / "licensing-evidence.json").write_text(result)
        print(result, end="")
    except BaseException:
        shutil.rmtree(args.output)
        raise


if __name__ == "__main__":
    main()
