// Dives the shipped page's own WASM: the Blood tests run natively and can't see its memory layout.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { check } from './words.mjs'
const html = fs.readFileSync(new URL('dist/index.html', import.meta.url), 'utf8')
const fields = html.match(/const FIELDS='([^']+)'/)[1].split(' ')
const wasm = Buffer.from(html.match(/id="wasm"[^>]*>([^<]+)</)[1], 'base64')
const w = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports
w.__wasm_call_ctors?.()
const size = 64 + fields.length
const p = w.blood_alloc((size + 1) * 8, 16) >>> 0
const mem = () => new Float64Array(w.memory.buffer, p, size + 1)
const get = k => mem()[64 + fields.indexOf(k)]
// Steers like a player: half-litre presses on the BCD against the speed, and gentle fins.
const swimTo = (depth, minutes) => {
  const end = get('time') + minutes
  for (let n = 0; n < 2e5 && !get('dead') && (get('time') < end || Math.abs(get('depth') - depth) > 0.5); n++) {
    const gap = depth - get('depth'), want = Math.max(-7, Math.min(12, gap * 4)), vy = get('vy')
    if (n % 20 === 0 && Math.abs(vy - want) > 2) w.puff(p, vy > want ? 1 : 0)
    w.step(p, 0, Math.abs(gap) < 0.4 ? 0 : Math.max(-0.2, Math.min(0.5, gap)), 0, 1)
  }
}
const start = () => { mem().fill(-7); w.init(p); assert.equal(w.enroll(p, 30, 175, 75, 1, 14), 1); w.set_lead(p, 5); mem()[64 + fields.indexOf('loc')] = 1; w.dive(p) }

start()
assert.equal(mem()[size], -7, 'Sim is bigger than FIELDS says')
assert.equal(get('scooter'), 0)
assert.equal(get('x'), 12)
swimTo(12, 15); w.plan(p)
assert.ok(get('ndl') > 60 && Math.abs(get('depth') - 12) < 0.6)
swimTo(5, 5); swimTo(0.3, 0); swimTo(0, 0)
assert.equal(w.climb(p), 1)
w.skip(p, 1)
assert.equal(get('dead'), 0)
assert.ok(Math.abs(get('since') - 60) < 1e-9)

// Holding Up all the way without letting gas out is fatal from depth.
assert.equal(w.enroll(p, 30, 0, 75, 1, 14), 0)
start(); mem()[64 + fields.indexOf('x')] = 180; swimTo(25, 5)
while (!get('dead') && get('depth') > 0) w.step(p, 0, -1, 0, 1)
assert.equal(get('dead'), 2)

// Saves from the first release still load: same fields in the same order, and newer ones only at the end.
const lines = ['const FIELDS', 'const HEAD', 'const usable'].map(k => html.split('\n').find(l => l.startsWith(k))).join('\n')
const { usable, OLD_SIZE } = new Function(lines + '\nreturn { usable, OLD_SIZE }')()
start()
const old = [...mem()].slice(0, 132)
assert.equal(OLD_SIZE, 132)
assert.equal(fields[67], 'broke')
assert.ok(usable(old) && usable([...old, 0]) && usable([...mem()].slice(0, size)) && !usable(old.slice(1)) && !usable([...mem()]))

assert.deepEqual(check(JSON.parse(fs.readFileSync(new URL('bs.json', import.meta.url), 'utf8'))), [], 'bs.json does not match the text in index.html')

console.log(`ok: wasm check (${wasm.length} byte module, ${html.length} byte page)`)
