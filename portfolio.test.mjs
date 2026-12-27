import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {names, shortHit} from './radbild.mjs'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const json = file => JSON.parse(read(file))
const html = read('index.html')
const road = json('hipkendahl.json')
const [original, revised, fixed] = road.traces

test('all local page assets, script imports, traces and anchor targets resolve offline', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length, 'duplicate id')
  const origin = 'https://portfolio.invalid'
  const local = new Set()
  function check(ref) {
    const url = new URL(ref, origin)
    if (url.origin !== origin) return
    const file = url.pathname.slice(1) || 'index.html'
    assert.ok(read(file).length, ref)
    local.add(file)
    if (file === 'index.html' && url.hash) assert.ok(ids.includes(url.hash.slice(1)), ref)
  }
  for (const [, ref] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) check(ref.replaceAll('&amp;', '&'))
  for (const [, ref] of read('site.css').matchAll(/url\(\s*['"]?([^'")\s]+)/g)) check(ref)
  const script = read('site.mjs')
  for (const [, ref] of script.matchAll(/\bfrom\s*['"]([^'"]+)['"]/g)) check(ref)
  for (const [, id, ref, note] of script.matchAll(/load\(\s*['"](\w+)['"],\s*['"]([^'"]+)['"],\s*['"](\w+)['"]/g)) {
    assert.ok(ids.includes(id), id)
    assert.ok(ids.includes(note), note)
    assert.equal(ref, {road: 'hipkendahl.json', restore: 'service.json', pocket: 'pocket.json'}[id])
    check(ref)
  }
  for (const [, id] of script.matchAll(/(?:\btext|\$)\(\s*['"](\w+)['"]/g)) {
    assert.ok(ids.includes(id), id)
  }
  for (const file of ['site.css', 'site.mjs', 'radbild.mjs', 'archivo.woff2', 'ibm-plex-mono.woff2', 'wuppertal.webp',
    'hipkendahl.json', 'service.json', 'pocket.json']) assert.ok(local.has(file), file)
  for(const name of ['archivo','ibm-plex-mono']){
    assert.equal(read(name+'.woff2').slice(0,4),'wOF2')
    assert.match(read('OFL-'+name+'.txt'), /SIL OPEN FONT LICENSE/i)
  }
  assert.equal(read('wuppertal.webp').slice(0,4),'RIFF')
  assert.match(html,/knotencheck\.html\?way=154867857/)
  assert.match(html,/fahrzeugtest\.html\?way=139513886/)
})

test('controls match the three traces, restore cases and chat steps', () => {
  for (const id of ['road', 'restore', 'pocket']) {
    const section = html.slice(html.indexOf('id="' + id + '"')).split(/<\/(?:figure|article)>/)[0]
    const buttons = section.match(/<button\b[^>]*>/g)
    assert.equal(buttons.length, 3, id)
    assert.equal(buttons.filter(b => b.includes('aria-pressed="true"')).length, 1, id)
  }
  const seek = html.match(/<input\b[^>]*id="seek"[^>]*>/)[0]
  for (const attr of ['min="0"', 'max="30"', 'step="1"']) assert.ok(seek.includes(attr))
})

test('Hipkendahl records 31 frames of four wheel probes per experiment', () => {
  assert.equal(road.way, 35111852)
  assert.equal(road.license, 'ODbL-1.0')
  assert.match(road.credit, /OpenStreetMap.*Geobasis NRW/)
  assert.deepEqual(names, ['Vorne links', 'Vorne rechts', 'Hinten links', 'Hinten rechts'])
  const counts = road.traces.map(({frames, track, s}) => {
    assert.equal(frames.length, 31)
    assert.ok(track.route.at(0)[3] < s && s < track.route.at(-1)[3])
    assert.equal(track.edges.length, track.route.length)
    assert.ok(track.triangles.length > 0)
    for (const face of track.triangles) {
      assert.equal(face.length, 3)
      for (const point of face) assert.ok(point.length === 3 && point.every(Number.isFinite))
    }
    let total = 0
    for (const {x, y, yaw, steer, hits} of frames) {
      assert.ok([x, y, yaw, steer].every(Number.isFinite))
      assert.equal(hits.length, 4)
      for (const [i, h] of hits.entries()) {
        assert.ok([h.x, h.y].every(Number.isFinite))
        // Rotate the recorded probe mounts back into the car's frame. The
        // signs identify each corner even as the suspension pitches and rolls.
        const right = (h.x - x) * Math.cos(yaw) - (h.y - y) * Math.sin(yaw)
        const forward = (h.x - x) * Math.sin(yaw) + (h.y - y) * Math.cos(yaw)
        assert.equal(right > 0, i % 2 === 1, names[i])
        assert.equal(forward > 0, i < 2, names[i])
        const hit = h.hit !== null
        if (hit) assert.ok(Number.isFinite(h.hit))
        assert.equal(h.code, hit ? null : 'MISS')
        assert.equal(shortHit(h), hit ? 'Kontakt' : 'Kein Kontakt')
        if (hit) total++
      }
    }
    return total
  })
  assert.deepEqual(counts, [67, 124, 99])
})

test('the third trace uses the revised mesh with the original start and steering', () => {
  const [a, b, c] = road.traces.map(t => t.frames[0])
  assert.deepEqual(road.traces.map(t => t.s.toFixed(2)), ['456.96', '457.04', '456.96'])
  assert.equal(Math.hypot(a.x - b.x, a.y - b.y).toFixed(2), '1.61')
  assert.notDeepEqual(original.track, revised.track)
  assert.deepEqual(fixed.track, revised.track)
  const pose = ({x, y, yaw, steer, hits}) => [x, y, yaw, steer, hits.map(h => [h.x, h.y])]
  assert.deepEqual(pose(a), pose(c))
  const misses = f => names.filter((_, i) => f.hits[i].hit === null)
  assert.deepEqual(misses(a), ['Vorne rechts'])
  assert.deepEqual(misses(b), [])
  assert.deepEqual(misses(c), ['Vorne links', 'Vorne rechts'])
  assert.deepEqual(misses(fixed.frames.at(-1)), [])
})

test('moving the slider follows each wheel through the recorded contact changes', () => {
  function changes({frames}) {
    const masks = frames.map(f => f.hits.map(h => h.hit === null ? '0' : '1').join(''))
    return masks.flatMap((mask, i) => mask === masks[i - 1] ? [] : [[i, mask]])
  }
  assert.deepEqual(changes(original), [[0, '1011'], [14, '0011'], [22, '0001']])
  assert.deepEqual(changes(revised), [[0, '1111']])
  assert.deepEqual(changes(fixed), [[0, '0011'], [10, '0111'], [15, '1111']])
})

test('an intact stale backup loses one record, a missing road prevents restart', () => {
  const cases = json('service.json')
  assert.deepEqual(Object.keys(cases).sort(), ['current', 'missing', 'stale'])
  const {current, stale, missing} = cases
  const race = current.before
  assert.deepEqual(race.best_ms, {'04': 81050, '12': 85080})
  assert.deepEqual(race.route, ['A', 'B', 'C', 'A'])
  for (const [id, report] of Object.entries(cases)) {
    assert.equal(report.case, id)
    assert.deepEqual(report.before, race)
    assert.equal(report.files, 5)
    assert.equal(report.matched, id === 'missing' ? 4 : 5)
    assert.equal(report.ok, id === 'current')
    assert.deepEqual(report.missing, id === 'missing' ? ['world/roads.csv'] : [])
  }
  assert.deepEqual(current.after, race)
  assert.deepEqual(stale.after, {...race, best_ms: {...race.best_ms, '04': 83420}})
  assert.equal(missing.after, null)
})

test('the Java replay blocks a retry and preserves the newer draft after the receipt', () => {
  const {commit, sent, steps} = json('pocket.json')
  assert.match(commit, /^[0-9a-f]{40}$/)
  assert.ok(read('examples/PocketTrace.java').includes('"' + commit + '"'))
  assert.equal(sent, 'Teste die Strecke.')
  const draft = 'Prüfe auch die Kurve.'
  assert.deepEqual(steps, [
    {delivery: 'SENDING', draft: sent, blocked: false, accepted: false},
    {delivery: 'UNCERTAIN', draft, blocked: true, accepted: false},
    {delivery: 'READY', draft, blocked: false, accepted: true},
  ])
})
