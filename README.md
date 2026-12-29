# Gnjurko

A scuba game that teaches buoyancy, decompression, gas mixes, hand signs, certification limits and no-fly time. Beginners start with a six-lesson Open Water Diver course. Play it at [gnjurko.ict.ba](https://gnjurko.ict.ba), in English or Bosnian.

It is a game, not dive training. Only an instructor can teach you to dive.

The simulation and every rule are written in [Blood](https://blood-lang.org) and run in the browser as WebAssembly.

- `gnjurko.blood`: constants, tables and the game state `Sim`; the page reads `Sim` by position, so add new fields at the end
- `deco.blood`: tissues (Bühlmann ZH-L16C), ceilings, no-stop times, gas planning
- `diver.blood`: breathing, oxygen, narcosis, buoyancy, cold, BCD
- `dive.blood`: certification limits, the buddy's signs, seabed and finds, briefing pay, the dive step
- `course.blood`: the Open Water Diver lessons
- `api.blood`: everything the page calls, with the shop, travel and marker buoy
- `index.html`: drawing, input, the dive shop and the logbook
- `bs.json`: the Bosnian text

## Build

Needs Node 22 and Blood 0.0.23. WebAssembly builds also need clang and lld (macOS: `brew install llvm lld`).

```sh
blood test     # the dive rules
./build.sh     # writes dist/index.html, one self-contained page, and checks it
```

## Translate

English text in `index.html` is marked ``tr`like this` `` and is also the key in `bs.json`. After changing text, run `./build.sh`: it lists every missing or outdated translation. `node words.mjs` prints all keys.

## Deploy

Every push to `main` is tested, built and deployed to Cloudflare by `.github/workflows/deploy.yml`. It needs the repository secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_ACCOUNT_ID`. In a fork, change the domain in `wrangler.jsonc` and the repository name in the workflow.

## License

[MIT](LICENSE)
