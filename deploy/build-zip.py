"""Build the delivery ZIP from deploy/docker-package.

Layout follows the existing package convention: flat root, forward-slash entry
names, no `.env`. Compress-Archive is avoided because it writes backslashes.

Usage: python -I build_zip.py <docker-package-dir> <output.zip>
"""
import os
import sys
import zipfile

src, out = sys.argv[1], sys.argv[2]
EXCLUDE_NAMES = {".env"}

count = 0
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
    for root, dirs, files in os.walk(src):
        dirs.sort()
        for name in sorted(files):
            if name in EXCLUDE_NAMES:
                continue
            full = os.path.join(root, name)
            rel = os.path.relpath(full, src).replace(os.sep, "/")
            archive.write(full, rel)
            count += 1

size = os.path.getsize(out)
print(f"entries={count} bytes={size} -> {out}")
