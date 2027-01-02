#!/usr/bin/env bash
set -euo pipefail

version=3.8.1
sha256=e72cf723a4a660438862282e8aecf3885fc8123e88bfcad534cf6b941a354b75

name=git-lfs-linux-amd64-v$version.tar.gz
dir=$(mktemp -d)

curl --fail --location --max-time 60 --retry 5 --retry-all-errors --show-error --silent \
  --output "$dir/$name" \
  "https://github.com/git-lfs/git-lfs/releases/download/v$version/$name"
echo "$sha256  $dir/$name" | sha256sum --check --quiet
tar --extract --gzip --file "$dir/$name" --directory "$dir"
install -m 755 "$dir/git-lfs-$version/git-lfs" "${1:-/usr/local/bin}/git-lfs"
git lfs version
