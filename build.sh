#!/bin/sh
# Builds dist/index.html: one self-contained page with the Blood module inlined.
# Needs blood (blood-lang.org) and, on macOS, `brew install llvm lld`.
set -eu
cd "$(dirname "$0")"
export PATH="$HOME/.blood/bin:$PATH"
[ -x /opt/homebrew/opt/llvm/bin/clang ] && export BLOOD_CC="${BLOOD_CC:-/opt/homebrew/opt/llvm/bin/clang}"
mkdir -p dist
blood build scuba --target wasm32-unknown-unknown --emit cdylib -o dist/scuba.wasm
node -e '
const fs = require("fs")
const page = fs.readFileSync("index.html", "utf8")
if (!page.includes("__WASM__")) throw Error("index.html lost its __WASM__ marker")
fs.writeFileSync("dist/index.html", page.replace("__WASM__", fs.readFileSync("dist/scuba.wasm").toString("base64")))'
node check.mjs
