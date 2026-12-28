// Draws every icon of list.txt in ink and writes src/core/icon_art.blood and settings/icon_tris.blood.
// Symbols come from Blood Icons (MIT), redrawn from Lucide (ISC); logos from Simple Icons (CC0).
//
//   git clone https://github.com/decocereus/blood-icons <dir>/blood-icons, then check out 635a578
//   npm pack simple-icons@16.42.0, unpacked in <dir>/simple-icons
//   bun scripts/icons/draw.ts <dir> [preview.html]
import earcut from "earcut@3.0.1"
import pc from "polygon-clipping@0.15.7"

type P = [number, number]
type Rings = P[][]
type Shape = P[][][]
const from = process.argv[2], preview = process.argv[3], here = import.meta.dir, root = here + "/../.."
const { pen } = await import(`${from}/blood-icons/tools/pen.ts`)
const { parse, along } = await import(`${from}/blood-icons/tools/geo.ts`)

// Shapes

const cubic = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t, m = (o: 0 | 1) => u * u * u * a[o] + 3 * u * u * t * b[o] + 3 * u * t * t * c[o] + t * t * t * d[o]
  return [m(0), m(1)]
}
/// The pen's outlines: a start, then relative curves, in twentieths.
const curves = (outlines: number[][]): Rings => outlines.map(o => {
  let at: P = [o[0] / 20, o[1] / 20]
  const out: P[] = [at]
  for (let i = 2; i + 5 < o.length; i += 6) {
    const q = [0, 2, 4].map(k => [at[0] + o[i + k] / 20, at[1] + o[i + k + 1] / 20] as P)
    for (let s = 1; s <= 4; s++) out.push(cubic(at, q[0], q[1], q[2], s / 4))
    at = q[2]
  }
  return out
})
/// What an even-odd fill of the rings covers.
const evenOdd = (rings: Rings): Shape => {
  const [first, ...rest] = rings.filter(r => r.length > 2).map(r => [r])
  return first ? pc.xor([first], ...rest.map(r => [r])) as Shape : []
}

const hash = (n: number, seed: number) => { let x = n * 2654435 + seed * 40503 + 12345; x = (x ^ (x >>> 13)) >>> 0; x = (x % 1000003 * 48271) % 2147483647; return x % 2001 / 1000 - 1 }
/// The uneven edge the pen gives a stroke, for a logo that is already filled.
const inked = (d: string, seed: number): Rings => parse(d, 0).filter((s: any) => s.len > .4).map((s: any, k: number) => {
  const n = Math.max(12, Math.ceil(s.len / .14)), rough = Math.min(.13, s.len / 60)
  return Array.from({ length: n }, (_, i) => {
    const at = i / n * s.len, p = along(s, at).p, q = along(s, Math.min(at + .05, s.len - 1e-6)).p, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
    const u = at / 1.1, b = Math.floor(u), t = u - b, v = (hash(b, seed + k) * (1 - t) + hash(b + 1, seed + k) * t) * rough
    return [p[0] + (q[1] - p[1]) / l * v, p[1] - (q[0] - p[0]) / l * v] as P
  })
})

/// Everything under the surface of the blood.
const pool = (level: number, seed: number): Shape => {
  const top: P[] = []
  for (let x = -4; x <= 28; x += .5) top.push([x, level + .34 * Math.sin(x * .85 + seed % 7) + .14 * Math.sin(x * 1.9 + seed % 5)])
  return [[[...top, [28, 40], [-4, 40]]]]
}
const bounds = (s: Shape) => { const y = s.flat(2).map(p => p[1]); return [Math.min(...y), Math.max(...y)] }
const seedOf = (t: string) => { let h = 7; for (const c of t) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return h >>> 0 }

type Art = { name: string; dipped: boolean; ink: Shape; blood: Shape }
/// A drawing with a room inside holds blood behind its line; any other is dipped in it.
const art = (name: string, ink: Shape, room: Shape, level: number): Art => {
  const p = pool(level, seedOf(name))
  return room.length
    ? { name, dipped: false, ink, blood: pc.intersection(room, p) as Shape }
    : { name, dipped: true, ink: pc.difference(ink, p) as Shape, blood: pc.intersection(ink, p) as Shape }
}
const drawn = (name: string, inner: string, grow = 1): Art => {
  const o = pen(name, inner), all = [o.ink, ...o.parts.map((p: any) => p.ink)].filter((i: number[][]) => i.length)
  const sized = (s: Shape): Shape => grow === 1 ? s : s.map(a => a.map(r => r.map(p => [p[0] * grow, p[1] * grow] as P)))
  const [first, ...rest] = all.map((i: number[][]) => evenOdd(curves(i)))
  return art(name, sized(pc.union(first, ...rest) as Shape), grow === 1 && o.room.length ? evenOdd(curves(o.room)) : [], o.level * grow)
}
const filled = (name: string, d: string): Art => {
  const ink = evenOdd(inked(d, seedOf(name) % 997)), [lo, hi] = bounds(ink)
  return art(name, ink, [], hi - (hi - lo) * .36)
}

// The list

const arts = new Map<string, Art>(), symbols: string[] = [], apps: string[] = [], own = new Map<string, string[]>()
const lines = (await Bun.file(here + "/list.txt").text()).split("\n").filter(l => l && !l.startsWith("#"))
for (const l of lines) if (l.startsWith("own ")) { const [, name, kind, ...d] = l.split(" "); own.set(name, [kind, d.join(" ")]) }
const lucide = new Map<string, string>()
for (const m of (await Bun.file(from + "/blood-icons/src/lucide.blood").text()).matchAll(/ICONS_\d+: str = ("(?:[^"\\]|\\.)*")/g))
  for (const l of (JSON.parse(m[1].replaceAll("\\$", "$")) as string).trim().split("\n")) { const [n, d] = l.split("\t"); lucide.set(n, d) }
const add = async (kind: string, name: string) => {
  if (arts.has(name)) return
  const mine = own.get(name)
  if (mine) {
    const [how, d] = mine, line = (k: number) => `<path d="${d.replace(/([A-Z])([^A-Z]*)/g, (_, c, n) => c + (c === "A" ? n.trim().split(/ +/).map((v: string, i: number) => i % 7 >= 2 && i % 7 <= 4 ? v : +v / k) : n.trim().split(/ +/).filter(Boolean).map((v: string) => +v / k)).join(" "))}"></path>`
    arts.set(name, how === "solid" ? filled(name, d) : drawn(name, line(how === "bold" ? 1.5 : 1), how === "bold" ? 1.5 : 1))
  } else if (kind === "logo") {
    arts.set(name, filled(name, (await Bun.file(`${from}/simple-icons/icons/${name}.svg`).text()).match(/ d="([^"]+)"/)![1]))
  } else {
    if (!lucide.has(name)) throw Error(`no icon is called ${name}`)
    arts.set(name, drawn(name, lucide.get(name)!))
  }
}
for (const l of lines) {
  const [kind, name, ...rest] = l.split(" ")
  if (kind === "own" && !name.startsWith("letter-")) continue
  await add(kind, name)
  if (kind === "symbol") for (const s of rest) symbols.push(`${s}=${name}`)
  if (kind === "app" || kind === "logo") for (const a of rest.join(" ").split(",")) apps.push(`${a.trim().toUpperCase()}=${name}`)
}

// The files

const DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", GRID = 40
const two = (v: number) => { if (v < 0 || v > 4095) throw Error(`out of range: ${v}`); return DIGITS[v >> 6] + DIGITS[v & 63] }
/// Fewer points, none further than `tol` from where the line was.
const thin = (p: P[], tol: number): P[] => {
  const keep = new Set([0, p.length - 1])
  const cut = (a: number, b: number) => {
    let far = 0, at = 0
    const [x, y] = p[a], dx = p[b][0] - x, dy = p[b][1] - y, l = Math.hypot(dx, dy)
    for (let i = a + 1; i < b; i++) { const d = l ? Math.abs(dy * (p[i][0] - x) - dx * (p[i][1] - y)) / l : Math.hypot(p[i][0] - x, p[i][1] - y); if (d > far) { far = d; at = i } }
    if (far > tol) { keep.add(at); cut(a, at); cut(at, b) }
  }
  cut(0, p.length - 1)
  return p.filter((_, i) => keep.has(i))
}
const area = (r: P[]) => Math.abs(r.reduce((n, p, i) => { const q = r[(i + 1) % r.length]; return n + p[0] * q[1] - q[0] * p[1] }, 0)) / 2
/// Whole steps of a fortieth. Rings come closed; specks go.
const rounded = (s: Shape): Shape => s.map(a => a.map(r => {
  const out: P[] = []
  for (const p of thin(r, .035)) { const q: P = [Math.round(p[0] * GRID), Math.round(p[1] * GRID)], was = out.at(-1); if (!was || was[0] !== q[0] || was[1] !== q[1]) out.push(q) }
  if (out.length > 1 && out[0][0] === out.at(-1)![0] && out[0][1] === out.at(-1)![1]) out.pop()
  return out
}).filter(r => r.length > 2 && area(r) > .06 * GRID * GRID)).filter(a => a.length)
/// A start in two digits each, then steps of one digit each, or `.` and a new place. `,` ends an outline.
const outlines = (s: Shape) => s.flat().map(r => two(r[0][0] + 512) + two(r[0][1] + 512) + r.slice(1).map((p, i) => {
  const dx = p[0] - r[i][0] + 32, dy = p[1] - r[i][1] + 32
  return dx >= 0 && dx < 64 && dy >= 0 && dy < 64 ? DIGITS[dx] + DIGITS[dy] : "." + two(p[0] + 512) + two(p[1] + 512)
}).join("") + ",").join("")
/// Three points in two digits each, then which sides are inside the shape.
const triangles = (s: Shape) => {
  let out = "", base = 0
  for (const a of s) {
    const next = new Map<number, number>(), holes: number[] = []
    let n = 0
    for (const r of a) { if (n) holes.push(n); r.forEach((_, i) => next.set(n + i, n + (i + 1) % r.length)); n += r.length }
    const t = earcut(a.flat(2), holes), inside = (x: number, y: number) => next.get(x) !== y && next.get(y) !== x
    for (let i = 0; i < t.length; i += 3) {
      const [x, y, z] = [t[i], t[i + 1], t[i + 2]]
      out += two(x + base) + two(y + base) + two(z + base) + DIGITS[(inside(x, y) ? 1 : 0) + (inside(y, z) ? 2 : 0) + (inside(z, x) ? 4 : 0)]
    }
    base += n
  }
  return out
}

const rows: string[] = [], tris: string[] = []
for (const a of [...arts.values()].sort((a, b) => a.name < b.name ? -1 : 1)) {
  a.ink = rounded(a.ink); a.blood = rounded(a.blood)
  rows.push(`${a.name}=${a.dipped ? "D" : "R"}${outlines(a.ink)}|${outlines(a.blood)}`)
  tris.push(`${a.name}=${triangles(a.ink)}|${triangles(a.blood)}`)
}
/// Rows in pieces a string can hold.
const pieces = (name: string, all: string[]) => {
  const out: string[] = [""]
  for (const r of all) { if (out.at(-1)!.length > 30000) out.push(""); out[out.length - 1] += r + "\\n" }
  return `priv const ${name}: [str; ${out.length}] = [\n${out.map(p => `    "\\n${p}",\n`).join("")}]\n`
}
const head = (what: string, ns: string) => `/// Generated by scripts/icons/draw.ts from list.txt. Do not edit. ${what}\n/// Symbols from Blood Icons (MIT) and Lucide (ISC), logos from Simple Icons (CC0): see THIRD_PARTY.md.\nnamespace ${ns}\n\n`
await Bun.write(root + "/src/core/icon_art.blood", head("The outlines of every icon in ink.", "chouse")
  + `/// SF Symbols names, each with the drawing that stands for it.\npub const SYMBOL_ART: str = "\\n${symbols.join("\\n")}\\n"\n\n/// The beginnings of apps' names in capitals, each with its drawing.\npub const APP_ART: str = "\\n${apps.join("\\n")}\\n"\n\n` + pieces("ART", rows)
  + `\n/// The row of a drawing, or nothing.\npub fn icon_row(name: str) -> str { row_in(ART, name) }\n`)
await Bun.write(root + "/settings/icon_tris.blood", head("The same icons cut in triangles, which is what the window can fill.", "chouse.settings") + pieces("TRIS", tris)
  + `\npub fn icon_triangles(name: str) -> str { chouse.row_in(TRIS, name) }\n`)
console.log(arts.size, "icons,", rows.join("").length, "and", tris.join("").length, "bytes")

if (preview) {
  const d = (s: Shape) => s.flat().map(r => "M" + r.map(p => p.map(v => v / GRID).join(" ")).join("L") + "Z").join("")
  await Bun.write(preview, `<!doctype html><body><style>body{background:#0A0A0A;color:#999;font:9px ui-monospace;display:grid;grid-template-columns:repeat(auto-fill,62px);gap:10px;margin:12px}div{text-align:center;overflow:hidden}svg{width:40px;height:40px;overflow:visible;display:block;margin:auto auto 5px}</style>`
    + [...arts.values()].map(a => `<div><svg viewBox="0 0 24 24"><path fill="#DC1F3A" d="${d(a.blood)}"/><path fill="#EDEDED" d="${d(a.ink)}"/></svg>${a.name.slice(0, 11)}</div>`).join(""))
}
