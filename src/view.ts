import * as T from 'three'
import {
  Land,
  vec,
  rng,
  sea,
  point,
  weather,
  plants,
  houses,
  beasts,
  clamp,
  day,
  basis,
  anchors,
  type World,
  type Point,
  type Item,
} from './world.ts'
import { Paint, pose, animal } from './models.ts'
const V = T.Vector3,
  Q = T.Quaternion,
  front = new V(0, 0, 1),
  up = new V(0, 1, 0)
const circle = Math.PI * 2
const el = (id: string) => document.getElementById(id)!
type Target = { p: T.Vector3; id: string; r: number }
function dispose(obj: T.Object3D) {
  obj.traverse((c) => {
    if (c instanceof T.Mesh || c instanceof T.Points) c.geometry.dispose()
  })
  obj.removeFromParent()
}
function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, circle)
  ctx.fill()
}
function shine(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col = '#ffd386') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col + 'ee')
  g.addColorStop(0.28, col + '66')
  g.addColorStop(1, col + '00')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}
function spark(c: CanvasRenderingContext2D, x: number, y: number, r: number, color = '#fff0c7') {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x, y, x + r * 0.74, y)
  c.quadraticCurveTo(x, y, x, y + r)
  c.quadraticCurveTo(x, y, x - r * 0.74, y)
  c.quadraticCurveTo(x, y, x, y - r)
  c.fill()
}
export class View {
  canvas = el('world') as HTMLCanvasElement
  fx = el('fx') as HTMLCanvasElement
  sky = el('sky') as HTMLCanvasElement
  ctx = this.fx.getContext('2d')!
  renderer?: T.WebGLRenderer
  scene = new T.Scene()
  group = new T.Group()
  cam = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 25)
  mat = new T.MeshLambertMaterial({ vertexColors: true })
  sun = new T.DirectionalLight()
  ambient = new T.HemisphereLight()
  land: Land
  s: World
  surface = new T.Group()
  props = new T.Group()
  lights: T.Vector3[] = []
  smoke: T.Vector3[] = []
  targets: Target[] = []
  characters: ReturnType<typeof animal>[] = []
  walkers: {
    p: T.Vector3
    path: T.Vector3[]
    rest: number
    facing: T.Vector3
    trail: T.Vector3[]
    obj: ReturnType<typeof animal>
  }[] = []
  moving: { obj: T.Group; p: Point; type: string }[] = []
  marker?: { p: Point; kind: string; ok: boolean; angle: number }
  ghost?: T.Mesh
  w = 1
  h = 1
  cx = 1
  cy = 1
  u = 1
  rad = 1
  zoom = 1
  des = 1
  rot = new Q()
  goal?: T.Quaternion
  vx = 0
  vy = 0
  phase = 1
  clock = 0
  last = 0
  quality = 1
  dpr = 1
  look = false
  night = false
  hour = -1
  skyIndex = 0
  cold = false
  low = false
  streak = 0
  reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  stop = false
  flakes: { x: number; y: number; z: number; s: number }[] = []
  ripples: Point[] = []
  fauna: Point[] = []
  constructor(s: World, look: boolean) {
    this.s = s
    this.land = new Land(s.seed)
    this.look = look
    this.phase = s.stage ? 1 : 0
    const r = rng('snow')
    for (let i = 0; i < 800; i++) this.flakes.push({ x: r(), y: r(), z: r(), s: r() })
    this.scene.add(this.group, this.sun, this.ambient)
    this.cam.position.z = 7
    this.sun.position.set(-3, 6, 4)
    this.group.add(this.surface, this.props)
    try {
      if (!new URLSearchParams(location.search).has('flat')) {
        this.renderer = new T.WebGLRenderer({
          canvas: this.canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
          preserveDrawingBuffer: true,
        })
        this.renderer.setClearColor(0, 0)
      }
    } catch {
      this.renderer = undefined
    }
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      this.canvas.style.visibility = 'hidden'
      this.low = true
    })
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.canvas.style.visibility = ''
      this.low = false
      this.refresh(true)
    })
    this.resize()
    window.addEventListener('resize', () => this.resize())
    document.addEventListener('visibilitychange', () => (this.last = 0))
    this.refresh(true)
    requestAnimationFrame(this.tick)
  }
  resize() {
    this.w = innerWidth
    this.h = innerHeight
    this.cx = this.w / 2
    this.cy = this.h * 0.468
    this.rad = Math.min(this.w * 0.465, this.h * (this.w > 700 ? 0.32 : 0.324))
    if (this.w > 700) this.cy = this.h * 0.459
    this.dpr = Math.min(devicePixelRatio, [1, 1.65, 2][this.quality])
    for (const c of [this.fx, this.sky]) {
      c.width = this.w * this.dpr
      c.height = this.h * this.dpr
      c.getContext('2d')!.scale(this.dpr, this.dpr)
    }
    this.renderer?.setPixelRatio(this.dpr)
    this.renderer?.setSize(this.w, this.h, false)
    this.background()
  }
  background() {
    const c = this.sky.getContext('2d')!,
      r = rng('constellations'),
      w = this.w,
      h = this.h
    c.clearRect(0, 0, w, h)
    for (let i = 0; i < (w * h) / 760; i++) {
      const x = r() * w,
        y = r() * h,
        z = r(),
        col = r() > 0.55 ? '#ffecba' : '#c9efff'
      c.globalAlpha = 0.18 + r() * 0.67
      if (z > 0.962) {
        shine(c, x, y, z * 8, '#f9c885')
        spark(c, x, y, 2 + r() * 3, col)
      } else dot(c, x, y, 0.2 + z * 0.9, col)
    }
    c.globalAlpha = 0.36
    for (const [x, y, b] of [
      [0.07, 0.28, 1],
      [0.93, 0.67, -1],
      [0.79, 0.19, -1],
      [0.16, 0.74, 1],
    ]) {
      c.beginPath()
      for (let j = 0; j < 6; j++) {
        let a = x * w + b * j * 19,
          d = y * h + Math.sin(j * 2 + x) * 16
        c.lineTo(a, d)
        c.strokeStyle = '#e9d9ba77'
        c.lineWidth = 0.6
        c.stroke()
        dot(c, a, d, 1.42, '#ffeabd')
        c.beginPath()
        c.moveTo(a, d)
      }
    }
    c.globalAlpha = 1
  }
  light() {
    const now = new Date(),
      hr = this.hour < 0 ? (this.look ? 19 : now.getHours() + now.getMinutes() / 60) : this.hour
    const daylight = clamp(Math.min((hr - 5) / 2, (19 - hr) / 2))
    this.night = hr < 6 || hr >= 18
    this.ambient.color.set('#8dafff').lerp(new T.Color('#fffcff'), daylight)
    this.ambient.groundColor.set('#a4acdc')
    this.ambient.intensity = 1.38 + daylight * 0.39
    this.sun.color.set('#ffdfcc').lerp(new T.Color('#fff1d4'), daylight)
    this.sun.intensity = 1.32 + daylight * 0.8
    document.body.style.setProperty('--light', String(daylight))
  }
  terrain() {
    for (const c of [...this.surface.children]) dispose(c)
    const l = this.land,
      r = rng(l.seed),
      cold = this.cold
    const geo = new T.IcosahedronGeometry(1, [35, 64, 83][this.quality]),
      pos = geo.attributes.position,
      colors: number[] = [],
      ocean: number[] = []
    const water = geo.clone(),
      o = water.attributes.position,
      n = new V()
    this.ripples = []
    this.fauna = []
    for (let i = 0; i < pos.count; i++) {
      n.fromBufferAttribute(pos, i).normalize()
      const h = l.height(n),
        c = new T.Color(cold ? '#c4e1ed' : '#73b688')
      if (h < 0.982) c.lerp(new T.Color(cold ? '#faffff' : '#ffdc9f'), clamp((0.982 - h) * 45))
      if (h > 1.09) c.lerp(new T.Color('#778da9'), clamp((h - 1.09) * 19))
      if (h > 1.14) c.lerp(new T.Color('#f8faff'), clamp((h - 1.14) * 21))
      if (!cold && n.z < -0.62) c.lerp(new T.Color('#df9fad'), 0.27)
      c.multiplyScalar(0.987 + 0.013 * Math.sin(n.x * 34 + n.y * 66) + 0.01 * Math.cos(n.z * 40))
      colors.push(c.r, c.g, c.b)
      pos.setXYZ(i, n.x * h, n.y * h, n.z * h)
      const d = new T.Color('#154a79')
        .lerp(new T.Color('#26b9c7'), clamp(1 - (sea - h) * 10))
        .lerp(new T.Color('#e9fff1'), clamp(1 - (sea - h) * 65))
      ocean.push(d.r, d.g, d.b)
      o.setXYZ(i, n.x * sea, n.y * sea, n.z * sea)
      if (i % 39 === 0 && h < sea - 0.012 && r() > 0.72) this.ripples.push(n.toArray())
      if (i % 147 === 0 && h > 0.99 && r() > 0.75) this.fauna.push(n.toArray())
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    water.setAttribute('color', new T.Float32BufferAttribute(ocean, 3))
    this.surface.add(new T.Mesh(geo, this.mat), new T.Mesh(water, this.mat))
    const b = new Paint()
    for (const i of l.forest) {
      const v = vec(i.p)
      b.root = pose(
        v,
        l.height(v) - 0.014,
        i.angle,
        i.id.startsWith('bay') ? 0.72 + r() * 0.15 : 0.48 + r() * 0.52,
      )
      b.tree(i, cold, 0, 0)
    }
    for (let j = 0; j < 380; j++) {
      const n = vec(point(r() * 6.28, Math.asin(2 * r() - 1))),
        h = l.height(n)
      if (h < sea - 0.015 || h > 1.14) continue
      b.root = pose(n, h - 0.004, r() * 6)
      if (h < 0.987 || r() < 0.28) {
        const w = 0.014 + r() * 0.034
        b.ball(cold ? '#e1ebf9' : '#aab9bd', 0, 0, 0, w * 1.26, w * 0.68, w)
      } else
        for (let a = 0; a < 3; a++)
          b.ball(
            cold ? '#f5fdff' : r() > 0.35 ? '#ffebba' : '#ffd6d6',
            a * 0.016,
            0.005,
            r() * 0.034,
            0.008,
            0.011,
            0.008,
          )
    }
    for (let i = 0; i < 9; i++) {
      const a = vec(point(-0.08 + Math.sin(i * 0.68) * 0.064, 0.48 - i * 0.041))
      b.root = pose(a, l.height(a), 0.4 * Math.sin(i))
      b.ball(cold ? '#bbadb3' : '#d8bc9a', 0, 0, 0, 0.05, 0.009, 0.027)
    }
    this.surface.add(b.mesh(this.mat))
  }
  refresh(all = false) {
    const old = this.cold
    this.light()
    this.skyIndex = weather(this.s)
    this.cold = this.skyIndex === 3
    if (all || old !== this.cold) this.terrain()
    for (const c of [...this.props.children]) dispose(c)
    this.targets = []
    this.moving = []
    const b = new Paint(),
      s = this.s,
      l = this.land
    const items = [...s.items]
    if (s.holidays.length && s.story === 2)
      items.push({ id: 'holiday', kind: '礼物堆', angle: 0, p: anchors[0], born: 0 })
    if (s.lit.length && s.story < 2) items.push({ id: 'gift', kind: '礼物堆', angle: 0, p: anchors[2], born: 0 })
    for (const it of items) {
      const n = vec(it.p),
        h = Math.max(sea, l.height(n))
      this.targets.push({
        id: it.id,
        p: n.clone().multiplyScalar(h + (houses.includes(it.kind) ? 0.135 : 0.072)),
        r: houses.includes(it.kind) ? 0.19 : 0.094,
      })
      b.root = pose(n, h - 0.005, it.angle)
      b.ball(this.cold ? '#a8bed3' : '#528d6c', 0, 0.003, 0, 0.089, 0.008, 0.072)
      if (plants.includes(it.kind))
        b.tree(it, this.cold, s.time, Math.floor(((new Date().getMonth() + 1) % 12) / 3))
      else if (houses.includes(it.kind)) {
        const on = it.light ?? (s.lit.length > 0 && (this.night || this.cold || s.story < 2))
        b.house(it, this.cold, on)
        if (it.kind === '风车') {
          const a = new Paint(),
            obj = new T.Group()
          for (let j = 0; j < 4; j++) {
            a.root.makeRotationZ(j * 1.571)
            a.box('#fff2ca', 0.095, 0.01, 0, 0.185, 0.045, 0.011)
          }
          obj.add(a.mesh(this.mat))
          const pivot = new T.Group()
          pivot.applyMatrix4(b.root)
          obj.position.set(0, 0.28, 0.162)
          pivot.add(obj)
          this.props.add(pivot)
          this.moving.push({ obj, p: it.p, type: 'mill' })
        }
      } else b.prop(it, this.cold)
    }
    for (const x of s.letters) {
      const n = vec(x.p),
        h = l.height(n),
        ripe = x.open <= s.time
      b.root = pose(n, h)
      b.cyl('#b07847', 0, 0.043, 0, 0.006, 0.09)
      b.box('#fdf4cd', 0, 0.082, 0, 0.073, 0.051, 0.014)
      b.ball('#b53e36', 0, 0.082, 0.009, 0.009)
      if (ripe)
        for (let j = 0; j < 9; j++)
          b.ball('#fffaf2', Math.sin(j * 0.7) * 0.07, 0.018, Math.cos(j * 0.7) * 0.07, 0.014)
      this.targets.push({ id: x.id, p: n.multiplyScalar(h + 0.065), r: 0.065 })
    }
    this.lights = b.lights
    this.smoke = b.smoke
    this.props.add(b.mesh(this.mat))
    const count = [0, 1, 3, 7, 14, 30, 60, 100].filter((a) => a <= day(s)).length
    while (this.walkers.length < count) {
      const j = this.walkers.length,
        obj = animal(j, this.mat),
        p = vec([point(-0.105, 0.365), point(0.188, 0.303), point(0.61, 0.25), ...anchors][j])
      this.group.add(obj.root)
      this.walkers.push({ obj, p, path: [], rest: 4 + j * 2, facing: basis(p)[1], trail: [] })
    }
    for (const w of this.walkers) w.path = []
  }
  preview(p?: Point, kind = '', angle = 0, ok = true) {
    if (this.ghost) {
      dispose(this.ghost)
      ;(this.ghost.material as T.Material).dispose()
      this.ghost = undefined
    }
    if (!p) {
      this.marker = undefined
      return
    }
    this.marker = { p, kind, ok, angle }
    const b = new Paint(),
      n = vec(p)
    b.root = pose(n, Math.max(sea, this.land.height(n)), angle)
    if (plants.includes(kind)) b.tree({ kind, p, id: 'pre', born: 0, angle }, this.cold, 0, 0)
    else if (houses.includes(kind)) b.house({ kind, p, id: 'pre', born: 0, angle }, this.cold, true)
    else if (kind === '信件') b.box('#fff1cd', 0, 0.065, 0, 0.115, 0.072, 0.025)
    else b.prop({ kind, p, id: 'pre', born: 0, angle }, this.cold)
    this.ghost = b.mesh(
      new T.MeshBasicMaterial({ color: ok ? 0x8bffcb : 0xff756b, opacity: 0.69, transparent: true }),
    )
    this.group.add(this.ghost)
  }
  follow(i: number, target: Point) {
    const a = this.walkers[i]
    if (a) {
      a.path = this.land.route(a.p, vec(target), this.s.items)
      a.rest = 0
    }
  }
  walk(dt: number) {
    this.walkers.forEach((a, i) => {
      a.rest -= dt
      if (a.rest <= 0 && !a.path.length) {
        const t = this.s.items.find((t) => houses.includes(t.kind))
        const d =
          t && (this.skyIndex === 2 || (this.night && Math.random() < 0.55))
            ? t.p
            : point(Math.random() * 6, Math.random() * 2 - 1)
        this.follow(i, d)
        a.path = a.path.slice(0, 5 + Math.floor(Math.random() * 6))
        a.rest = 6 + Math.random() * 12
      }
      const move = !!a.path.length,
        rate = i === 6 ? 0.27 : 0.105
      if (move) {
        const dest = a.path[0],
          dist = a.p.distanceTo(dest),
          next = a.p
            .clone()
            .lerp(dest, clamp((dt * rate) / (dist || 1)))
            .normalize()
        if (this.land.height(next) < 0.958) {
          a.path = []
          a.rest = 2
        } else {
          if (dist > 0.004) a.facing.lerp(dest.clone().sub(a.p).normalize(), clamp(dt * 5))
          a.p = next
          if (dist < 0.009) a.path.shift()
          if (!a.trail.length || next.distanceTo(a.trail.at(-1)!) > 0.047) {
            a.trail.push(next.clone())
            if (a.trail.length > 12) a.trail.shift()
          }
        }
      }
      const n = a.p,
        [e, b] = basis(n),
        angle = Math.atan2(a.facing.dot(e), a.facing.dot(b))
      const time = this.clock + i * 3,
        step = Math.sin(time * 14),
        sit = !move && this.night && a.rest > 5
      const { root, body, feet, tail, head } = a.obj
      root.matrixAutoUpdate = false
      root.matrix.copy(
        pose(
          n,
          this.land.height(n) + (i === 6 ? 0.14 + 0.04 * Math.sin(time * 3) : 0),
          angle,
          i === 0 ? 1.14 : i === 2 ? 1 : 0.76,
        ),
      )
      root.matrixWorldNeedsUpdate = true
      body.position.y = move ? Math.abs(step) * (i === 1 ? 0.037 : 0.009) : 0.002 * Math.sin(time * 3)
      body.scale.y = sit ? 0.79 : 1
      head.rotation.y = Math.sin(time * 1.6) * 0.3
      head.rotation.x = sit ? 0.39 : Math.sin(time * 2) * 0.13
      tail.rotation.y = Math.sin(time * 4) * 0.48
      feet.forEach((f, j) => (f.rotation.x = move ? step * (j === 0 || j === 3 ? 0.51 : -0.51) : 0))
    })
  }
  project(v: T.Vector3) {
    const p = v.clone().applyQuaternion(this.rot)
    return { x: this.cx + p.x * this.u, y: this.cy - p.y * this.u, z: p.z }
  }
  pick(x: number, y: number) {
    const px = (x - this.cx) / this.u,
      py = (this.cy - y) / this.u,
      r = px * px + py * py,
      q = this.rot.clone().invert()
    if (r > 1.64) return
    for (let z = 1.29; z > 0; z -= 0.009) {
      const n = new V(px, py, z).applyQuaternion(q),
        h = n.length()
      if (h <= Math.max(sea, this.land.height(n.normalize()))) return n.toArray()
    }
  }
  hit(x: number, y: number) {
    for (const i of this.s.lit) {
      const [sx, sy] = this.starPoint(i)
      if (this.zoom < 1.18 && Math.hypot(sx - x, sy - y) < 16) return 'memory' + i
    }
    const a: Target[] = [...this.targets]
    this.walkers.forEach((w, i) =>
      a.push({
        p: w.p.clone().multiplyScalar(this.land.height(w.p) + (i === 6 ? 0.23 : 0.093)),
        id: 'pet' + i,
        r: 0.092,
      }),
    )
    this.land.treasures.forEach((v, i) => {
      if (!this.s.found.includes(i))
        a.push({ p: vec(v).multiplyScalar(this.land.height(vec(v)) + 0.039), id: 'find' + i, r: 0.05 })
    })
    let best = 1,
      match = ''
    for (const t of a) {
      const p = this.project(t.p),
        d = Math.hypot(p.x - x, p.y - y) / Math.max(t.r * this.u, 19)
      if (p.z > 0.02 && d < best) {
        best = d
        match = t.id
      }
    }
    return match
  }
  focus(p: Point, d = 1.48) {
    const n = vec(p),
      q = new Q().setFromUnitVectors(n, front),
      local = basis(n)[1].clone().negate().applyQuaternion(q)
    this.goal = new Q().setFromAxisAngle(front, Math.atan2(local.x, local.y)).multiply(q)
    this.des = d
    this.vx = this.vy = 0
  }
  home() {
    this.goal = new Q()
    this.des = 1
    this.vx = this.vy = 0
  }
  rotate(x: number, y: number) {
    this.rot.premultiply(new Q().setFromEuler(new T.Euler(y, x, 0))).normalize()
  }
  flat(c: CanvasRenderingContext2D) {
    const u = this.u,
      r = sea * u
    dot(c, this.cx, this.cy, r, '#3778a3')
    c.save()
    c.beginPath()
    c.arc(this.cx, this.cy, r, 0, circle)
    c.clip()
    const inv = this.rot.clone().invert()
    for (let x = -1; x < 1; x += 0.036)
      for (let y = -1; y < 1; y += 0.036) {
        const z = 1 - x * x - y * y
        if (z <= 0) continue
        const h = this.land.height(new V(x, y, Math.sqrt(z)).applyQuaternion(inv))
        if (h > sea) {
          c.fillStyle = this.cold ? '#d0e8ef' : h > 1.08 ? '#afcbd2' : '#82b79a'
          c.fillRect(
            Math.floor(this.cx + x * r),
            Math.floor(this.cy - y * r),
            Math.ceil(r * 0.036) + 1,
            Math.ceil(r * 0.036) + 1,
          )
        }
      }
    c.restore()
    c.font = Math.max(15, u * 0.13) + 'px sans-serif'
    c.textAlign = 'center'
    for (const t of [
      ...this.land.forest,
      ...this.s.items,
      ...this.s.letters.map((l) => ({ kind: '信', p: l.p })),
      ...this.walkers.map((w, i) => ({ kind: beasts[i], p: w.p.toArray() })),
    ]) {
      const p = this.project(vec(t.p).multiplyScalar(0.94))
      if (p.z > 0)
        c.fillText(
          plants.includes(t.kind)
            ? '🌲'
            : houses.includes(t.kind)
              ? '🏠'
              : t.kind === '信'
                ? '✉️'
                : beasts.includes(t.kind)
                  ? ['🦊', '🐰', '🦌', '🐿️', '🐈', '🐕', '🐦', '🦔'][beasts.indexOf(t.kind)]
                  : '🎁',
          p.x,
          p.y,
        )
    }
  }

  starPoint(i: number) {
    const a = [3.49, 3.81, 3.9, 4.23, 4.44, 4.78, 5, 5.21, 5.48, 5.73, 5.96, 6.3][i],
      r = this.rad * [0.81, 0.85, 0.75, 0.89][i % 4]
    return [this.cx + Math.cos(a) * r, this.cy + Math.sin(a) * r]
  }
  effects() {
    const c = this.ctx,
      w = this.w,
      h = this.h,
      t = this.clock,
      r = this.rad * this.zoom,
      x = this.cx,
      y = this.cy,
      u = this.u,
      k = this.skyIndex
    c.clearRect(0, 0, w, h)
    c.save()
    c.globalAlpha = clamp(this.phase * 2)
    if (!this.renderer || this.low) this.flat(c)
    if (this.phase < 1) {
      for (const f of this.flakes.slice(0, 240)) {
        const b = f.z * circle + t * 0.64,
          d = r * (0.09 + f.x * (1.7 - this.phase * 1.4))
        dot(c, x + Math.cos(b) * d, y + Math.sin(b) * d, f.s * 1.8, '#ffe2a8')
      }
    }
    const alpha = c.globalAlpha
    c.save()
    c.beginPath()
    c.arc(x, y, r, 0, circle)
    c.clip()
    const skyAlpha = clamp(2.5 - this.zoom * 1.45)
    if (skyAlpha > 0) {
      c.save()
      c.globalAlpha *= skyAlpha
      const mx = x + r * (0.59 + Math.sin(t * 0.042) * 0.061),
        my = y - r * (0.565 + Math.cos(t * 0.042) * 0.055)
      shine(c, mx, my, r * 0.24, '#ffe0a3')
      c.fillStyle = '#ffefcf'
      c.beginPath()
      c.arc(mx, my, r * 0.088, 0, circle)
      c.fill()
      for (let j = 0; j < 11; j++)
        dot(c, mx + 0.059 * r * Math.cos(j * 5), my + 0.051 * r * Math.sin(j * 4), r * 0.009, '#dba17238')
      c.restore()
    }
    for (let j = 0; j < this.ripples.length; j++) {
      const p = this.project(vec(this.ripples[j]).multiplyScalar(sea))
      if (p.z > 0.15) {
        const q = 0.5 + 0.5 * Math.sin(j + t * 1.8)
        c.fillStyle = 'rgba(176,249,255,' + (0.08 + 0.27 * q) + ')'
        c.fillRect(p.x - 2 * q, p.y, u * 0.037 * q, 1)
        if (j % 23 === 0) spark(c, p.x, p.y, 2 * q, '#ffeeaa')
      }
    }
    if (k === 3)
      for (const a of this.walkers)
        for (const tr of a.trail) {
          const p = this.project(tr.clone().multiplyScalar(this.land.height(tr) + 0.003))
          if (p.z > 0.32) dot(c, p.x, p.y, u * 0.006, '#536f9366')
        }
    for (const a of this.smoke)
      for (let j = 0; j < 7; j++) {
        let b = (t * 0.31 + j / 7) % 1
        const p = this.project(a.clone().multiplyScalar(1 + b * 0.145))
        if (p.z > 0)
          dot(
            c,
            p.x + Math.sin(b * 5 + t) * b * u * 0.052,
            p.y,
            u * (0.017 + b * 0.024),
            'rgba(255,239,226,' + (0.33 - b * 0.33) + ')',
          )
      }
    for (const a of this.lights) {
      const p = this.project(a)
      if (p.z > 0.12) shine(c, p.x, p.y, 0.131 * u, '#ffae3c')
    }
    if (this.zoom < 1.18 && this.phase > 0.9) {
      for (const i of this.s.lit) {
        const [sx, sy] = this.starPoint(i)
        if (i % 4 && this.s.lit.includes(i - 1)) {
          const [ax, ay] = this.starPoint(i - 1)
          c.strokeStyle = '#ffe4a678'
          c.lineWidth = 0.8
          c.beginPath()
          c.moveTo(ax, ay)
          c.lineTo(sx, sy)
          c.stroke()
        }
        shine(c, sx, sy, 13)
        spark(c, sx, sy, 5 + Math.sin(t * 1.4 + i) * 1.4)
      }
    }
    if (k === 6) {
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = ['#ff9096', '#ffc382', '#ffe796', '#8be7ba', '#93cafa', '#d4a5ff'][i] + 'ac'
        c.lineWidth = r * 0.017
        c.beginPath()
        c.arc(x, y + 0.04 * r, r * (0.89 - 0.017 * i), 3.57, 5.83)
        c.stroke()
      }
    }
    for (let i = 0; i < this.fauna.length; i++) {
      const a = vec(this.fauna[i]),
        p = this.project(a.clone().multiplyScalar(this.land.height(a) + 0.057)),
        xx = p.x + Math.cos(i + t) * 0.041 * u,
        yy = p.y + Math.sin(i + t) * 0.024 * u
      if (p.z < 0.16 || i > 24) continue
      if (this.night) shine(c, xx, yy, (3 + Math.sin(t * 2 + i)) * 1.7)
      else if (k !== 2 && k !== 3)
        for (const b of [-1, 1]) dot(c, xx + b * (1 + Math.sin(8 * t)), yy, 1.55, '#ffe1ad')
    }
    if (k === 1 || k === 4 || k === 5)
      for (let j = 0; j < (k === 4 ? 33 : 8); j++) {
        const f = this.flakes[j],
          a = t * (k === 5 ? 0.22 : 0.055) + j * 2.7
        const xx = x + Math.sin(a) * r * 0.89,
          yy = y + (f.s - 0.5) * r * 1.57
        if (Math.cos(a) < 0 && Math.abs(yy - y) < r * 0.6) continue
        for (let i = -2; i <= 2; i++)
          dot(
            c,
            xx + i * 0.053 * r,
            yy + 0.012 * r * i * i,
            (k === 4 ? 0.24 : 0.066) * r,
            k === 4 ? '#dcf5ff12' : '#e6f6ff51',
          )
      }
    if ([2, 3, 7, 9].includes(k)) {
      let count = [120, 310, 740][this.quality]
      for (let i = 0; i < count; i++) {
        const f = this.flakes[i],
          q = (f.y + t * (k === 2 ? 0.64 : 0.044 + f.s * 0.057)) % 1
        let a = f.x * 2 - 1 + 0.034 * Math.sin(4 * q + f.z * 7 + t * 0.45),
          b = (q - 0.5) * 2
        if (a * a + b * b > 1) continue
        const spin = clamp(this.vx * 20, -2, 2) * (1 - f.z)
        const xx = x + r * (a * Math.cos(spin) - b * Math.sin(spin)),
          yy = y + r * (b * Math.cos(spin) + a * Math.sin(spin))
        if (k === 2) {
          c.strokeStyle = '#c2e7ff88'
          c.lineWidth = 0.9
          c.beginPath()
          c.moveTo(xx, yy)
          c.lineTo(xx - 3, yy + 12)
          c.stroke()
        }
        if (k === 3 || k === 9) dot(c, xx, yy, 0.5 + f.s * 1.6, k === 9 ? '#ffdf9acc' : '#ffffffe0')
        if (k === 7 && i < 100) {
          const z = y - 0.63 * r + Math.sin(a * 4 + t) * 0.07 * r
          const g = c.createLinearGradient(0, z - 0.21 * r, 0, z + 0.062 * r)
          g.addColorStop(0, '#86fac000')
          g.addColorStop(0.85, '#70ffcc55')
          g.addColorStop(1, '#a497f300')
          c.fillStyle = g
          c.fillRect(xx, z - 0.21 * r, 0.02 * r, 0.272 * r)
        }
      }
    }
    c.restore()
    if (k === 8 || t % 19 < 1.44) {
      const d = k === 8 ? 5 : 1
      for (let j = 0; j < d; j++) {
        const p = ((t % 19) + j * 0.41) % 1.44,
          v = j * 1.5
        c.strokeStyle = '#fef1cfcc'
        c.lineWidth = 1.25
        c.beginPath()
        c.moveTo((0.83 - p * 0.48) * w, (0.028 + p * 0.19 + v * 0.07) * h)
        c.lineTo((0.92 - p * 0.48) * w, (p * 0.19 + v * 0.07) * h)
        c.stroke()
      }
    }
    this.land.treasures.forEach((a, i) => {
      if (
        this.s.found.includes(i) ||
        this.s.stage < 3 ||
        (this.s.story < 2 && i === 0) ||
        (i === 2 && this.s.story < 2)
      )
        return
      const n = vec(a),
        p = this.project(n.clone().multiplyScalar(this.land.height(n) + 0.039))
      if (p.z > 0.2) {
        shine(c, p.x, p.y, 10)
        spark(c, p.x, p.y, 4 + Math.sin(i + t * 2) * 1.3)
      }
    })
    if (this.s.lit.length && this.s.story < 2) {
      if (this.s.story === 1)
        for (let j = 0; j < 34; j++) {
          const n = vec(point(2.92 - 0.021 * Math.sin(j * 0.47) + 0.02 * (j % 2), 0.1 - j * 0.027))
          if (this.land.height(n) < 0.963) continue
          const f = this.project(n.multiplyScalar(this.land.height(n) + 0.014))
          if (f.z > 0.2) {
            dot(c, f.x, f.y, 2.3, '#986a59aa')
            dot(c, f.x - 1.5, f.y - 3, 1, '#765348')
            dot(c, f.x + 1.5, f.y - 3, 1, '#765348')
          }
        }
      const p = this.project(vec(anchors[2]).multiplyScalar(this.land.height(vec(anchors[2])) + 0.109))
      if (p.z > 0.35) {
        shine(c, p.x, p.y, 25 + 5 * Math.sin(t * 3), '#ffcf72')
        spark(c, p.x, p.y - 20 - 5 * Math.sin(t * 3), 8)
      }
    }
    if (this.marker) {
      const n = vec(this.marker.p),
        p = this.project(n.clone().multiplyScalar(Math.max(sea, this.land.height(n))))
      c.strokeStyle = this.marker.ok ? '#9bffda' : '#ff8b86'
      c.lineWidth = 2
      c.beginPath()
      c.arc(p.x, p.y, 0.13 * u, 0, circle)
      c.stroke()
    }
    if (skyAlpha > 0) {
      c.globalAlpha = alpha * skyAlpha * clamp((this.phase - 0.73) * 4)
      const g = c.createRadialGradient(x, y, r * 0.66, x, y, r)
      g.addColorStop(0, '#9edfff00')
      g.addColorStop(0.65, '#a4cfff0e')
      g.addColorStop(0.87, '#97f1ff24')
      g.addColorStop(0.966, '#cef8ff5b')
      g.addColorStop(1, '#e5faffad')
      c.fillStyle = g
      c.beginPath()
      c.arc(x, y, r, 0, circle)
      c.fill()
      c.strokeStyle = '#c4edfaad'
      c.lineWidth = 1.3
      c.stroke()
      for (const [a, b, d, l, o] of [
        [3.6, 4.42, 0.94, 0.019, 0.44],
        [3.84, 4.16, 0.907, 0.043, 0.23],
        [5.53, 6.08, 0.956, 0.012, 0.52],
        [0.05, 0.36, 0.96, 0.008, 0.61],
        [2.39, 2.83, 0.955, 0.015, 0.37],
        [3.69, 4.37, 0.978, 0.006, 0.66],
      ]) {
        c.globalAlpha = alpha * o * skyAlpha
        c.strokeStyle = '#ffffff'
        c.lineWidth = l * r
        c.lineCap = 'round'
        c.beginPath()
        c.arc(x, y, r * d, a, b)
        c.stroke()
      }
      c.globalAlpha = alpha * skyAlpha
      for (const a of [3.95, 5.81, 0.58]) {
        shine(c, x + Math.cos(a) * r * 0.99, y + Math.sin(a) * r * 0.99, 15, '#defcff')
        spark(c, x + Math.cos(a) * r * 0.99, y + Math.sin(a) * r * 0.99, 6, 'white')
      }
      this.base(c, x, y, r)
    }
    c.restore()
  }
  base(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
    c.save()
    c.translate(x, y + r * 0.934)
    c.scale(r, r)
    const brass = c.createLinearGradient(-0.58, 0, 0.58, 0)
    for (const [s, k] of [
      [0, '#684226'],
      [0.14, '#ffa959'],
      [0.25, '#fff3bd'],
      [0.46, '#bd7433'],
      [0.68, '#653219'],
      [0.9, '#f6bd70'],
      [1, '#874827'],
    ] as const)
      brass.addColorStop(s, k)
    function ellipse(y: number, w: number, h: number, col: string | CanvasGradient) {
      c.fillStyle = col
      c.beginPath()
      c.ellipse(0, y, w, h, 0, 0, circle)
      c.fill()
    }
    ellipse(0.089, 0.568, 0.11, '#060c21')
    ellipse(0.063, 0.567, 0.107, brass)
    ellipse(0.037, 0.553, 0.109, '#543534')
    ellipse(0.012, 0.515, 0.106, '#292641')
    ellipse(-0.008, 0.507, 0.097, brass)
    ellipse(-0.031, 0.496, 0.095, '#482a2c')
    ellipse(-0.052, 0.481, 0.094, brass)
    ellipse(-0.058, 0.461, 0.083, '#1b2540')
    for (let j = -6; j <= 6; j++)
      spark(c, j * 0.071, 0.115 - 0.0011 * j * j, j === 0 ? 0.022 : j % 2 === 0 ? 0.012 : 0.006)
    c.restore()
  }
  tick = (ms: number) => {
    if (this.stop) return
    requestAnimationFrame(this.tick)
    if (document.hidden || (this.last && ms - this.last < (this.phase === 0 ? 220 : this.quality === 2 ? 15 : 30)))
      return
    const dt = this.last ? Math.min((ms - this.last) / 1000, 0.08) : 0.01
    this.last = ms
    this.clock += dt
    if (this.phase === 1 && this.quality > 0 && dt > 0.058) {
      if (++this.streak > 75) {
        this.quality--
        this.streak = 0
        this.resize()
        this.refresh(true)
      }
    } else this.streak = Math.max(0, this.streak - 2)
    if (this.goal) {
      this.rot.slerp(this.goal, this.reduce ? 1 : 1 - Math.exp(-dt * 7))
      if (this.rot.angleTo(this.goal) < 0.002) this.goal = undefined
    } else {
      this.rotate(this.vx, this.vy)
      this.vx *= 0.92
      this.vy *= 0.92
    }
    this.zoom += (this.des - this.zoom) * (this.reduce ? 1 : 1 - Math.exp(-dt * 11))
    this.u = (this.rad * this.zoom) / 1.58
    const h = this.h / this.u
    this.cam.left = -this.w / this.u / 2
    this.cam.right = -this.cam.left
    this.cam.top = this.cy / this.u
    this.cam.bottom = this.cam.top - h
    this.cam.updateProjectionMatrix()
    this.group.quaternion.copy(this.rot)
    this.group.scale.setScalar(0.005 + clamp(this.phase * 1.43))
    this.props.visible = this.phase > 0.6
    if (this.phase < 1) {
      this.surface.children[0].scale.setScalar(0.87 + 0.13 * clamp((this.phase - 0.25) * 3.9))
      this.surface.children[2].scale.setScalar(0.7 + 0.3 * clamp((this.phase - 0.53) * 4))
    } else if (this.surface.children[2].scale.x !== 1) {
      this.surface.children[0].scale.setScalar(1)
      this.surface.children[2].scale.setScalar(1)
    }
    for (const w of this.walkers) w.obj.root.visible = this.phase > 0.78
    this.walk(dt)
    for (const a of this.moving) a.obj.rotation.z += dt * (this.skyIndex === 5 ? 2 : 0.46)
    if (this.phase > 0 && !this.low) this.renderer?.render(this.scene, this.cam)
    this.effects()
  }
  photo() {
    const a = document.createElement('canvas'),
      c = a.getContext('2d')!,
      size = 768
    a.width = size
    a.height = 920
    const g = c.createLinearGradient(0, 0, 0, 920)
    g.addColorStop(0, '#0b1736')
    g.addColorStop(0.56, '#284d79')
    g.addColorStop(1, '#0f1630')
    c.fillStyle = g
    c.fillRect(0, 0, 768, 920)
    const z = size / (this.rad * 2.25)
    c.save()
    c.translate(384, 384)
    c.scale(z, z)
    for (const layer of [this.sky, this.canvas, this.fx]) c.drawImage(layer, -this.cx, -this.cy, this.w, this.h)
    c.restore()
    c.fillStyle = '#fff3d4'
    c.textAlign = 'center'
    c.font = '32px serif'
    c.fillText('✧   ' + this.s.name + '   ✧', 384, 810)
    c.font = '21px sans-serif'
    c.fillText(new Date().toLocaleDateString() + '   ·   第 ' + (day(this.s) + 1) + ' 天', 384, 862)
    return a.toDataURL('image/jpeg', 0.86)
  }
}
