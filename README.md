# Bottom time

A scuba game that teaches buoyancy, decompression, gas mixes, hand signs, certification limits and no-fly time. Beginners start with a six-lesson Open Water Diver course. The simulation and every rule are written in [Blood](https://blood-lang.org) and run in the browser as WebAssembly.

- `scuba.blood`: tissues (Bühlmann ZH-L16C), buoyancy, cold, oxygen, narcosis, gas use, certifications, the course, the buddy's signs, shop, marker buoy, travel
- `index.html`: drawing, input, the dive shop and the logbook; reads the game state as one `Float64Array`
- `./build.sh`: writes the self-contained `dist/index.html` and checks its WASM. Commit the result.
- `blood test`: the dive rules

Needs Blood 0.0.23. On macOS, WebAssembly builds also need `brew install llvm lld`.

## Deploy

Cloudflare serves `dist/` as static files (`wrangler.jsonc`):

```sh
./build.sh && npx wrangler@4 deploy
```

The first time, run `npx wrangler@4 login`.
