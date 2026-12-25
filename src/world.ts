import { Vector3 as V } from 'three'
export type Point = [number, number, number]
export type Item = {
  id: string
  kind: string
  p: Point
  angle: number
  born: number
  roof?: number
  light?: boolean
  bonus?: number
}
export type Letter = {
  id: string
  p: Point
  text: string
  born: number
  open: number
  read?: boolean
  sky: string
  photo?: string
}
export const DAY = 86400000,
  sea = 0.95
export const plants = '松树 橡树 白桦 樱花树 苹果树 枫树 柳树 银星树 向日葵 雏菊 薰衣草 月光花'.split(' ')
export const houses = '森林木屋 海边小屋 玻璃花房 观星台 小灯塔 动物小屋 风车 树屋 小木桥 圣诞小屋'.split(' ')
export const decor =
  '路灯 木栅栏 长椅 邮箱 秋千 花盆 路牌 雪人 石板路 帐篷 野餐垫 鸟巢 篝火 圣诞树 彩灯 礼物堆 许愿井 木桶 贝壳 南瓜 蘑菇 石灯 花环 小木船 白石 桶花 风向标 旗帜 叠石 小木桩'.split(
    ' ',
  )
export const beasts = '白狐 雪兔 小鹿 松鼠 花猫 小狗 蓝雀 刺猬'.split(' ')
export const skies = '晴天 多云 小雨 大雪 薄雾 微风 彩虹 极光 流星雨 星尘雨'.split(' ')
export const memories =
  '为世界取名 种下第一棵树 安放第一座小屋 认识第一位邻居 看见雪花 找到红丝带 封存一封信 见证树木长大 遇见彩虹 迎接新居民 相伴一个月 星球的生日'.split(
    ' ',
  )
export const milestones: [[number, string], ...[number, string][]] = [
  [1, '门前多了两行脚印，雪兔沿着小路搬来了。'],
  [3, '一只小鹿来到林间，还带来了一袋银星树种子。'],
  [7, '第一棵树的枝头多了鸟巢。松鼠也来了。'],
  [14, '漂流瓶靠岸了。纸上画着一只花猫。'],
  [30, '夜里有一场为你而来的流星雨。小狗住进了林间。'],
  [60, '蓝雀捎来一枚褪色的花瓣。'],
  [100, '第一棵树下立起了木牌。刺猬在旁边安了家。'],
  [365, '星球满一岁了。回头看看最初的那张相片吧。'],
]
export const places = ['月牙湾', '松果森林', '桃色山谷', '白昼山', '无名岛', '镜湖岸']
export function point(lon: number, lat: number): Point {
  return [Math.sin(lon) * Math.cos(lat), Math.sin(lat), Math.cos(lon) * Math.cos(lat)]
}
export const anchors = [
  point(0, 0.55),
  point(-0.85, 0.5),
  point(2.92, 0.18),
  point(0.15, 1.21),
  point(1.54, -0.58),
  point(-2.23, -0.19),
]
export const surprises =
  '松果 海螺 雪铃 小鹿角 紫水晶 橘子 香菇 琥珀 漂流瓶 贝壳 花种 萤石 雪绒花 红枫叶 蓝羽毛 橡果 旧钥匙 星星碎片 木雕兔 风铃'.split(
    ' ',
  )
export const vec = (p: Point) => new V(...p)
export function rng(seed: string) {
  let a = 2166136261
  for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 16777619)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function uid() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
}
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const day = (s: World) => Math.floor(Math.max(0, s.time - s.birth) / DAY)
export function newWorld(seed = uid(), look = false) {
  const birth = Date.now() - (look ? DAY * 4 : 0)
  const items: Item[] = look
    ? ['圣诞小屋', '圣诞树', '路灯', '雪人', '木栅栏', '木栅栏', '礼物堆', '松树', '路灯'].map((kind, i) => {
        const [x, y, a] = [
          [0.06, 0.64, -0.13],
          [-0.4, 0.53, 0.1],
          [0.31, 0.4, 0],
          [0.49, 0.46, -0.2],
          [-0.22, 0.32, 0.1],
          [-0.4, 0.31, 0.06],
          [-0.37, 0.39, 0],
          [0.66, 0.66, 0],
          [-0.05, 0.24, 0],
        ][i]
        return { id: 'init' + i, kind, born: birth, p: point(x, y), angle: a }
      })
    : []
  return {
    version: 1,
    generator: 1,
    seed,
    birth,
    time: Date.now(),
    name: look ? '晚灯' : '',
    stage: look ? 3 : 0,
    items,
    stars: (look ? [birth, birth, birth, birth, birth, ...Array(7).fill(0)] : Array(12).fill(0)) as number[],
    lit: look ? [0, 1, 2] : ([] as number[]),
    friends: {} as Record<string, string>,
    visits: {} as Record<string, number>,
    holidays: [] as number[],
    found: [] as number[],
    letters: [] as Letter[],
    draft: '',
    story: 0,
    seen: -1,
    weather: look ? 3 : -1,
    until: 0,
    photo: '',
    week: '',
    month: '',
    island: '无名岛',
    notes: [] as string[],
    revision: 0,
  }
}
export type World = ReturnType<typeof newWorld>
export const code = (s: World) => 'W-' + s.seed.slice(0, 4).toUpperCase() + '-' + s.seed.slice(4, 8).toUpperCase()
export function check(s: World) {
  if (s && s.version === 1) s.holidays ??= []
  const pos = (p: Point) =>
    Array.isArray(p) && p.length === 3 && p.every(Number.isFinite) && Math.abs(vec(p).length() - 1) < 0.001
  if (
    !s ||
    s.version !== 1 ||
    s.generator !== 1 ||
    !/^[0-9a-f]{32}$/.test(s.seed) ||
    !Number.isFinite(s.time) ||
    !Number.isFinite(s.birth) ||
    s.time < s.birth ||
    ![0, 1, 2, 3].includes(s.stage) ||
    !Number.isSafeInteger(s.revision) ||
    !Number.isInteger(s.weather) ||
    s.weather < -1 ||
    s.weather >= skies.length ||
    typeof s.name !== 'string' ||
    typeof s.island !== 'string' ||
    !Array.isArray(s.stars) ||
    !Array.isArray(s.lit) ||
    !Array.isArray(s.found) ||
    !Array.isArray(s.notes) ||
    !Array.isArray(s.holidays) ||
    typeof s.friends !== 'object' ||
    !s.friends ||
    !s.visits ||
    !s.lit.every((i) => Number.isInteger(i) && i >= 0 && i < 12) ||
    !s.stars.every((i) => Number.isFinite(i)) ||
    s.stars.length !== 12 ||
    !Array.isArray(s.items) ||
    s.items.length > 240 ||
    !s.items.every(
      (x) =>
        pos(x.p) &&
        [...plants, ...houses, ...decor].includes(x.kind) &&
        Number.isFinite(x.angle) &&
        Number.isFinite(x.born),
    ) ||
    !Array.isArray(s.letters) ||
    !s.letters.every(
      (x) =>
        pos(x.p) &&
        typeof x.text === 'string' &&
        x.text.length <= 2000 &&
        Number.isFinite(x.open) &&
        Number.isFinite(x.born),
    ) ||
    ![s.photo, s.week, s.month, ...s.letters.map((l) => l.photo)].every(
      (x) => !x || /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x),
    )
  )
    throw Error('这份备份不完整，或来自更新的版本。原存档已保留。')
  return s
}
export function advance(s: World, now = Date.now()) {
  s.time = Math.max(now, s.time)
  const d = day(s)
  if (s.items.some((x) => plants.indexOf(x.kind) >= 0 && plants.indexOf(x.kind) < 8 && growth(x, s.time) === 1))
    earn(s, 7)
  if (d >= 1) earn(s, 9)
  if (d >= 30) earn(s, 10)
  if (d >= 365) earn(s, 11)
  const today = new Date(s.time),
    year = today.getFullYear()
  if (
    today.getMonth() === 11 &&
    today.getDate() >= 25 &&
    year > new Date(s.birth).getFullYear() &&
    !s.holidays.includes(year)
  ) {
    s.holidays.push(year)
    s.notes.unshift(year + ' 年圣诞节，红丝带又出现了。去木屋看看吧。')
  }
}
export function earn(s: World, i: number) {
  s.stars[i] ||= s.time
}
export function growth(it: Item, now: number) {
  const t = now - it.born + (it.bonus || 0)
  return t < 1800000 ? 0.26 : t < 21600000 ? 0.45 : t < DAY ? 0.72 : 1
}
export function weather(s: World) {
  if (s.weather >= 0 && (s.until <= 0 || s.time < s.until)) return s.weather
  const roll = rng(s.seed + 'sky' + Math.floor(s.time / 14400000))()
  if (roll > 0.955) return 6 + (Math.floor(roll * 130) % 4)
  return [0, 0, 1, 2, 3, 5, 4, 0, 1, 0][Math.floor(roll * 10)]
}
export function size(k: string) {
  return houses.includes(k)
    ? k === '动物小屋'
      ? 0.086
      : k === '小木桥'
        ? 0.074
        : 0.146
    : plants.includes(k)
      ? plants.indexOf(k) < 8
        ? 0.062
        : 0.027
      : k === '圣诞树'
        ? 0.079
        : k === '木栅栏'
          ? 0.061
          : 0.041
}
export function basis(n: V) {
  const east = new V(n.z, 0, -n.x)
  if (east.lengthSq() < 1e-10) east.set(1, 0, 0)
  east.normalize()
  return [east, east.clone().cross(n).normalize()]
}
export class Land {
  seed: string
  hills: number[][]
  waves: number[][]
  forest: Item[] = []
  treasures: Point[] = []
  nodes: V[] = []
  links: number[][] = []
  constructor(seed: string) {
    this.seed = seed
    const r = rng(seed + 'land1')
    this.hills = anchors.map((a, i) => [...a, [0.87, 0.65, 0.87, 0.68, 0.43, 0.69][i] + r() * 0.14])
    for (let i = 0; i < 7; i++) this.hills.push([...point(6.28 * r(), Math.asin(r() * 2 - 1)), 0.26 + r() * 0.48])
    this.waves = Array.from({ length: 7 }, (_, i) => [...point(r() * 6.28, r() * 3 - 1.5), r() * 6.28, 6 + 4 * i])
    for (const [lon, lat] of [
      [-0.56, 0.81],
      [-0.78, 0.63],
      [-0.84, 0.42],
      [-0.36, 0.92],
      [0.52, 0.92],
      [0.82, 0.62],
      [0.92, 0.43],
    ]) {
      const p = point(lon, lat)
      if (this.height(vec(p)) > 0.975) this.forest.push({ kind: '松树', id: 'bay' + lon, p, born: 0, angle: 0 })
    }
    const f = rng(seed + 'forest1')
    this.treasures = anchors.slice()
    for (let i = 0; i < 2200; i++) {
      const p = point(6.28 * f(), Math.asin(f() * 2 - 1)),
        n = vec(p),
        h = this.height(n)
      if (
        h < 0.975 ||
        h > 1.115 ||
        (n.z > 0.58 && n.y > -0.15) ||
        anchors.some((a) => n.distanceTo(vec(a)) < 0.12)
      )
        continue
      if (this.treasures.length < 20 && this.treasures.every((t) => n.distanceTo(vec(t)) > 0.24)) {
        this.treasures.push(p)
        continue
      }
      if (this.forest.some((t) => n.distanceTo(vec(t.p)) < 0.125)) continue
      const kind =
        n.z < -0.62 && f() > 0.25 ? '樱花树' : f() < 0.78 ? '松树' : ['橡树', '白桦', '枫树'][Math.floor(f() * 3)]
      this.forest.push({ kind, id: 'f' + i, p, born: 0, angle: f() * 6 })
      if (this.forest.length >= 89 && this.treasures.length === 20) break
    }
  }
  height(n: V) {
    const { x, y, z } = n
    let border = -1
    for (const [a, b, c, d] of this.hills) border = Math.max(border, x * a + y * b + z * c - 1 + (d * d) / 2)
    let ripple = 0
    for (const [a, b, c, p, h] of this.waves) ripple += (Math.sin((x * a + y * b + z * c) * h + p) * 0.19) / h
    let height = 0.95 + clamp((border + ripple * 1.7) * 0.52, -0.093, 0.094) + ripple * 0.47
    const top = x * 0.05 + y * 0.946 + z * 0.32
    height += clamp((top - 0.88) * 9) ** 2 * 0.175
    const bay = x * 0.03 + y * 0.48 + z * 0.875
    height += (1.042 - height) * clamp((bay - 0.76) * 7)
    // A common shoreline leaves a flat landing, even on the smallest islands.
    height -=
      clamp((z - 0.71) * 5) *
      clamp((0.21 - y + 0.056 * Math.cos(x * 7) + 0.041 * Math.sin(x * 13 + y * 6)) * 3.6) *
      0.144
    const lake = x * -0.62 - y * 0.45 - z * 0.642
    height -= clamp((lake - 0.952) * 31) * 0.17
    return height
  }
  buildNav() {
    if (this.nodes.length) return
    const cols = 64,
      rows = 33
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++)
        this.nodes.push(vec(point((i * Math.PI * 2) / cols, ((j - 16) * Math.PI) / 34)))
    const h = this.nodes.map((n) => this.height(n))
    this.links = this.nodes.map((n, i) => {
      const out: number[] = []
      for (const a of [-1, 0, 1])
        for (const b of [-1, 0, 1]) {
          const j = i - (i % cols) + (((i % cols) + a + cols) % cols) + cols * b
          if (
            j !== i &&
            h[i] > 0.966 &&
            h[j] > 0.966 &&
            Math.abs(h[j] - h[i]) < 0.05 &&
            this.height(n.clone().lerp(this.nodes[j], 0.5).normalize()) > 0.96
          )
            out.push(j)
        }
      return out
    })
  }
  route(n: V, target: V, items: Item[]) {
    this.buildNav()
    const obstacles = items
      .filter((t) => size(t.kind) > 0.055)
      .map((t) => ({ p: vec(t.p), r: size(t.kind) + 0.018 }))
    const allowed = this.nodes.map(
      (p, i) => this.links[i].length && !obstacles.some((t) => p.distanceTo(t.p) < t.r),
    )
    let start = -1
    this.nodes.forEach((v, i) => {
      if (allowed[i] && (start < 0 || v.dot(n) > this.nodes[start].dot(n))) start = i
    })
    if (start < 0) return []
    let end = start
    const q = [start],
      prev = new Map([[start, -1]])
    for (let a = 0; a < q.length; a++) {
      const i = q[a]
      if (this.nodes[i].dot(target) > this.nodes[end].dot(target)) end = i
      for (const j of this.links[i])
        if (allowed[j] && !prev.has(j)) {
          prev.set(j, i)
          q.push(j)
        }
    }
    const path: V[] = []
    for (let i = end; i >= 0; i = prev.get(i)!) path.unshift(this.nodes[i])
    return path
  }
  safe(n: V, k: string, items: Item[], angle = 0, id = '') {
    const h = this.height(n),
      r = size(k),
      [e, b] = basis(n),
      bridge = k === '小木桥'
    if (k === '小木船')
      return h > sea
        ? '请把小船放到海面'
        : items.some((it) => it.id !== id && n.distanceTo(vec(it.p)) < 0.12)
          ? '这里已经有东西了'
          : ''
    if (!bridge && h < 0.962) return '这里太湿了，试试岸上'
    if (bridge) {
      const v = e.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b, -Math.sin(angle))
      if (
        h > sea ||
        [1, -1].some(
          (a) =>
            this.height(
              n
                .clone()
                .addScaledVector(v, a * 0.2)
                .normalize(),
            ) < 0.96,
        )
      )
        return '桥面放在窄水道上，两端都要接岸'
    }
    for (let j = 0; j < 8 && !bridge; j++) {
      const p = n
        .clone()
        .addScaledVector(e, Math.cos((j * Math.PI) / 4) * r)
        .addScaledVector(b, Math.sin((j * Math.PI) / 4) * r)
        .normalize()
      if (this.height(p) < 0.954 || Math.abs(this.height(p) - h) > (houses.includes(k) ? 0.042 : 0.065))
        return '坡度太大，换块平地吧'
    }
    if (items.some((it) => it.id !== id && n.distanceTo(vec(it.p)) < size(it.kind) + r)) return '这里已经有东西了'
    if (this.forest.some((it) => n.distanceTo(vec(it.p)) < 0.055 + r)) return '避开这片树林试试'
    return ''
  }
}
