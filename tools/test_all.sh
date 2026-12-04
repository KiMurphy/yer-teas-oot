#!/usr/bin/env bash
# Run every test for Yer Tea's Oot. Stops at the first failing stage.
#   bash tools/test_all.sh
set -e
cd "$(dirname "$0")/.."
echo "== Balance: normal runs";      node tools/check.js | tail -11
echo; echo "== Balance: taps-aff runs"; TAPS=1 node tools/check.js | tail -11
echo; echo "== Story scans";            node tools/scan.js
echo; echo "== Browser";                python3 tools/browser.py
echo; echo "== Depth";                  python3 tools/depth.py
echo; echo "Everything passed."
