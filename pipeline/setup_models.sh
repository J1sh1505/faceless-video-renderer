#!/usr/bin/env bash
# Downloads the Kokoro-82M voice model (Apache-2.0) from the kokoro-onnx GitHub release.
# ~330 MB, one time. Runs on CPU, no GPU or account needed.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)/models"
mkdir -p "$DIR"
BASE="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  if [ ! -s "$DIR/$f" ]; then echo "downloading $f"; curl -fL --retry 3 -o "$DIR/$f" "$BASE/$f"; fi
done
echo "models ready in $DIR"
