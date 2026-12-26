#!/bin/bash
# Save the phone's current screen as a goldie raw capture.
# Usage: goldie/capture-phone.sh <adb-serial> <scene-id>
set -euo pipefail
serial=$1 scene=$2
raw="$(cd "$(dirname "$0")" && pwd)/out/raw/pixel-10-pro"
mkdir -p "$raw"
adb -s "$serial" exec-out screencap -p > "$raw/$scene.png"
RAW="$raw" SERIAL="$serial" node -e '
const fs = require("node:fs"), path = require("node:path");
const raw = process.env.RAW;
const screenshots = fs.readdirSync(raw).filter((f) => f.endsWith(".png"))
  .map((f) => ({ sceneId: path.parse(f).name, file: path.join(raw, f) }));
fs.writeFileSync(path.join(raw, "manifest.json"), JSON.stringify({
  device: "pixel-10-pro", udid: process.env.SERIAL,
  capturedAt: new Date().toISOString(), screenshots, preview: null }, null, 2));'
echo "$raw/$scene.png"
