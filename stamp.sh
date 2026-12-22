#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
pages=(index.html dino.html)
for asset in styles.css filter.js machines.js dino.css dino-sprites.js dino.js; do
  version=$(sha256sum "$asset" | cut -c1-10)
  sed -i -E "s#\"${asset//./\\.}(\?v=[0-9a-f]+)?\"#\"$asset?v=$version\"#" "${pages[@]}"
done
grep -oE '[a-z-]+\.(css|js)\?v=[0-9a-f]+' "${pages[@]}"
