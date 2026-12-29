#!/bin/sh
# Builds dist/index.html: one self-contained page with the Blood module inlined.
# Needs blood (blood-lang.org) and, on macOS, `brew install llvm lld`.
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
[ -x /opt/homebrew/opt/llvm/bin/clang ] && export BLOOD_CC="${BLOOD_CC:-/opt/homebrew/opt/llvm/bin/clang}"
mkdir -p dist
blood build gnjurko --target wasm32-unknown-unknown --emit cdylib -o dist/gnjurko.wasm
node -e '
const fs = require("fs")
const page = fs.readFileSync("index.html", "utf8")
const fill = { __WASM__: fs.readFileSync("dist/gnjurko.wasm").toString("base64"), __BS__: JSON.stringify(JSON.parse(fs.readFileSync("bs.json"))) }
for (const mark in fill) if (page.split(mark).length !== 2) throw Error("index.html needs one " + mark)
fs.writeFileSync("dist/index.html", page.replace(/__WASM__|__BS__/g, m => fill[m]))'
rm dist/gnjurko.wasm
node check.mjs
