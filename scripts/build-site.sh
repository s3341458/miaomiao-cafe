#!/usr/bin/env bash
set -euo pipefail
# Cache art by its contents. Local next dev/start continue to serve /art directly.
version=$(cd public/art && shasum -a 256 *.webp | shasum -a 256 | cut -c1-20)
CAFE_EXPORT=1 NEXT_PUBLIC_ART_VERSION="$version" npm run build
mkdir -p "out/art/$version"
mv out/art/*.webp "out/art/$version/"
grep -Fq "/art/$version/cafe.webp" out/index.html
test -s out/icon.png
test -s out/index.txt
