#!/usr/bin/env python3
"""Build the distributable ScrollShot extension ZIP for the current version.

Only runtime files (and LICENSE) are packaged; the master logo, scripts,
workflow and documentation stay out of the archive. The ZIP has a single
top-level folder, so extracting it gives a folder that can be selected with
Chrome's "Load unpacked".

Usage:
    python scripts/package.py
Output:
    dist/ScrollShot-v<manifest version>.zip
"""

from __future__ import annotations

import argparse
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ALWAYS_INCLUDED = ("manifest.json", "LICENSE")
# Not referenced from manifest.json, but loaded at runtime.
EXTRA_RUNTIME_FILES = ("content.js", "offscreen.html", "offscreen.js")

# A fixed timestamp keeps repeated builds byte-for-byte reproducible.
ZIP_TIMESTAMP = (2026, 1, 1, 0, 0, 0)


def collect_files(manifest: dict) -> list[str]:
    paths = set(ALWAYS_INCLUDED) | set(EXTRA_RUNTIME_FILES)

    worker = manifest.get("background", {}).get("service_worker")
    if not worker:
        raise SystemExit("manifest.json has no background.service_worker")
    paths.add(worker)

    icon_maps = (manifest.get("icons"), manifest.get("action", {}).get("default_icon"))
    for icon_map in icon_maps:
        if isinstance(icon_map, str):
            paths.add(icon_map)
        elif isinstance(icon_map, dict):
            paths.update(icon_map.values())

    return sorted(paths)


def validate_path(relative: str) -> Path:
    candidate = (ROOT / relative).resolve()
    if not candidate.is_relative_to(ROOT):
        raise SystemExit(f"Refusing a path outside the repository: {relative}")
    if not candidate.is_file():
        raise SystemExit(f"Missing runtime file: {relative}")
    return candidate


def build(output_dir: Path) -> Path:
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    version = manifest.get("version", "")
    # Chrome only accepts 1-4 dot-separated integers (0-65535) as a
    # manifest version, not SemVer pre-release suffixes.
    if not re.fullmatch(r"\d+(?:\.\d+){0,3}", version) or any(
        int(part) > 65535 for part in version.split(".")
    ):
        raise SystemExit(
            f"manifest.json version must be 1-4 dot-separated integers (0-65535): {version!r}"
        )
    if manifest.get("manifest_version") != 3:
        raise SystemExit("ScrollShot is expected to use Manifest V3")

    files = collect_files(manifest)
    source_files = {relative: validate_path(relative) for relative in files}

    output_dir.mkdir(parents=True, exist_ok=True)
    zip_path = output_dir / f"ScrollShot-v{version}.zip"
    root_folder = f"ScrollShot-v{version}"

    with zipfile.ZipFile(
        zip_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9
    ) as archive:
        for relative, source in source_files.items():
            info = zipfile.ZipInfo(
                f"{root_folder}/{relative}", date_time=ZIP_TIMESTAMP
            )
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            archive.writestr(info, source.read_bytes(), compresslevel=9)

    print(f"Built {zip_path} ({zip_path.stat().st_size:,} bytes)")
    for relative in files:
        print(f"  {relative}")
    return zip_path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out", type=Path, default=ROOT / "dist", help="Output directory (default: dist/)"
    )
    args = parser.parse_args()
    build(args.out.resolve())


if __name__ == "__main__":
    main()
