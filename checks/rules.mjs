import assert from 'node:assert/strict'
import { Land, vec, point, anchors, DAY, advance, day, newWorld, growth, check, uid } from '../src/world.ts'
const set = new Set()
for (let i = 0; i < 1000; i++) {
  const seed = i.toString(16).padStart(32, '0'),
    map = new Land(seed)
  assert.equal(map.treasures.length, 20)
  assert(!map.safe(vec(point(-0.31, 0.48)), '松树', []))
  assert(!map.safe(vec(point(0.07, 0.62)), '森林木屋', [{ kind: '松树', p: point(-0.31, 0.48) }]))
  assert(map.height(vec(anchors[2])) > 0.965)
  set.add(map.height(vec(point(1.9, -0.13))).toFixed(4))
  if (i % 50 === 0) {
    const copy = new Land(seed)
    assert.deepEqual(map.treasures, copy.treasures)
    assert.deepEqual(map.forest, copy.forest)
    const path = map.route(vec(anchors[0]), vec(anchors[1]), [])
    assert(path.length > 2 && path.every((n) => map.height(n) > 0.96))
  }
}
assert(set.size > 30)
const w = newWorld()
const now = w.birth
w.items.push({ kind: '松树', born: now, id: uid(), p: anchors[0], angle: 0 })
advance(w, now + DAY * 31)
advance(w, now + DAY * 2)
assert.equal(day(w), 31)
assert.equal(growth(w.items[0], w.time), 1)
assert(w.stars[7] && w.stars[10])
assert.throws(() => check({ ...w, items: [{ p: [0, 0, 2] }] }))
assert.throws(() => check({ ...w, version: 3 }))
console.log('1000 个种子、落点、导航、时间回拨及异常存档通过')
