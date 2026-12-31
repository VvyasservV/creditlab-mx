#!/usr/bin/env bash
set -eu
engine=${ENGINE:-docker}
image=creditlab:1.0.0
opts=()
if [[ "$engine" == podman ]]; then opts+=(--format docker); fi
"$engine" build "${opts[@]}" -t "$image" .
id=$("$engine" run -d --read-only --cap-drop ALL --security-opt no-new-privileges -p 127.0.0.1::8000 "$image")
trap '"$engine" rm -f "$id" >/dev/null' EXIT
url=http://$("$engine" port "$id" 8000/tcp | head -1)
curl --retry 12 --retry-delay 1 --retry-all-errors -fsS "$url/health"
python3 api/smoke.py "$url"
