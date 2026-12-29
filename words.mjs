// Compares the page's text with a translation. `node words.mjs` lists every key; build.sh fails on a missing or stale one.
import fs from 'node:fs'
const html = fs.readFileSync(new URL('index.html', import.meta.url), 'utf8')
const at = html.indexOf('<script id="wasm"'), body = html.slice(html.indexOf('<body>'), at), js = html.slice(html.indexOf('const FIELDS'))
export const keys = new Set()
// Reads a template literal from just after its backtick; returns [key, end].
const template = i => {
  let key = '', n = 0
  for (; js[i] !== '`'; i++) if (js.startsWith('${', i)) { key += `{${n++}}`; i = code(i + 2) } else key += js[i]
  return [key, i]
}
// Skips an expression up to its closing brace.
const code = i => {
  for (; js[i] !== '}'; i++) {
    if (js[i] === '{') i = code(i + 1)
    else if (js[i] === '`') i = template(i + 1)[1]
    else if (js[i] === "'") i = js.indexOf("'", i + 1)
  }
  return i
}
if (/\wtr`/.test(js)) throw Error("a word is glued to tr`")
for (const m of js.matchAll(/\btr`/g)) keys.add(template(m.index + 3)[0])
const word = t => /[a-z]{2}/.test(t) && keys.add(t.trim())
for (const m of body.matchAll(/>([^<]+)</g)) word(m[1])
for (const m of body.matchAll(/(?:aria-label|title)="([^"]+)"/g)) word(m[1])

export function check(words) {
  const holes = t => (t.match(/\{\w\}/g) || []).sort().join()
  return [...[...keys].filter(k => !words[k]).map(k => 'missing: ' + k), ...Object.keys(words).filter(k => !keys.has(k)).map(k => 'stale: ' + k),
    ...[...keys].filter(k => words[k] && holes(k) !== holes(words[k])).map(k => 'different {n}: ' + k)]
}
if (process.argv[1] === new URL(import.meta.url).pathname) console.log(JSON.stringify([...keys], null, 1))
