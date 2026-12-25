import * as T from 'three'
import { plants, houses, decor, rng, type Item, growth, basis } from './world.ts'
const V = T.Vector3,
  M = T.Matrix4
const shapes = new Map<string, T.BufferGeometry>()
const snow = '#fff8f4',
  bark = '#764031',
  honey = '#ffbf52',
  red = '#c93932',
  green = '#227268',
  black = '#302334',
  gold = '#f4b74d'
function geo(k: string) {
  if (!shapes.has(k)) {
    const g =
      k === 'box'
        ? new T.BoxGeometry()
        : k === 'ball'
          ? new T.SphereGeometry(1, 10, 7)
          : k === 'ring'
            ? new T.TorusGeometry(1, 0.12, 5, 18)
            : new T.CylinderGeometry(+k, 1, 1, 12)
    shapes.set(k, g)
  }
  return shapes.get(k)!
}
export function pose(n: T.Vector3, h: number, a = 0, s = 1) {
  const [e, b] = basis(n)
  return new M()
    .makeBasis(e, n, b)
    .setPosition(n.clone().multiplyScalar(h))
    .multiply(new M().makeRotationY(a))
    .scale(new V(s, s, s))
}
// Batch the painted miniature parts into one mesh, keeping only articulated parts separate.
export class Paint {
  root = new M()
  pos: number[] = []
  rgb: number[] = []
  normal: number[] = []
  idx: number[] = []
  lights: T.Vector3[] = []
  smoke: T.Vector3[] = []
  detail = true
  shape(
    k: string,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    rx = 0,
    ry = 0,
  ) {
    const g = geo(k),
      col = new T.Color(c),
      p = g.attributes.position,
      n = g.attributes.normal,
      off = this.pos.length / 3
    const m = new M()
      .makeRotationFromEuler(new T.Euler(rx, ry, rz))
      .scale(new V(w, h, d))
      .setPosition(x, y, z)
      .premultiply(this.root)
    const nm = new T.Matrix3().getNormalMatrix(m),
      v = new V(),
      glow = c === honey ? 3 : 1
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m)
      this.pos.push(v.x, v.y, v.z)
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize()
      this.normal.push(v.x, v.y, v.z)
      const f = glow * (0.92 + 0.13 * p.getY(i))
      this.rgb.push(col.r * f, col.g * f, col.b * f)
    }
    for (const i of g.index!.array) this.idx.push(i + off)
  }
  box(c: string, x: number, y: number, z: number, w: number, h: number, d: number, rz = 0, rx = 0, ry = 0) {
    this.shape('box', c, x, y, z, w, h, d, rz, rx, ry)
  }
  ball(c: string, x: number, y: number, z: number, w: number, h = w, d = w, rz = 0, rx = 0) {
    this.shape('ball', c, x, y, z, w, h, d, rz, rx)
  }
  cyl(c: string, x: number, y: number, z: number, w: number, h: number, t = 1, rz = 0, rx = 0) {
    this.shape(String(t), c, x, y, z, w, h, w, rz, rx)
  }
  glow(x: number, y: number, z: number) {
    this.lights.push(new V(x, y, z).applyMatrix4(this.root))
  }
  mesh(mat: T.Material) {
    const g = new T.BufferGeometry()
    for (const [key, arr] of [
      ['position', this.pos],
      ['color', this.rgb],
      ['normal', this.normal],
    ] as const)
      g.setAttribute(key, new T.Float32BufferAttribute(arr, 3))
    g.setIndex(this.idx)
    return new T.Mesh(g, mat)
  }
  tree(i: Item, cold: boolean, now: number, season: number) {
    const k = i.kind,
      r = rng(i.id),
      orn = k === '圣诞树',
      type = plants.indexOf(k)
    if (i.born) this.root.scale(new V(1, 1, 1).multiplyScalar(orn ? 1.27 : growth(i, now)))
    if (type >= 8) {
      for (let j = 0; j < 5; j++) {
        const x = (r() - 0.5) * 0.084,
          z = (r() - 0.5) * 0.08,
          h = 0.044 + r() * 0.054
        this.cyl(green, x, h * 0.5, z, 0.003, h)
        this.ball(
          ['#ffbe28', snow, '#c788ff', '#daeeff'][type - 8],
          x,
          h,
          z,
          0.013,
          type === 10 ? 0.03 : 0.012,
          0.013,
        )
        this.ball(type === 8 ? bark : gold, x, h + 0.009, z + 0.006, 0.006)
      }
      return
    }
    this.cyl(type === 2 ? '#dedde4' : bark, 0, 0.068, 0, 0.021, 0.18, 0.65)
    if (type === 0 || orn || type === 7) {
      for (let j = 0; j < 4; j++) {
        const y = 0.096 + j * 0.059,
          w = 0.12 - j * 0.019
        this.cyl(
          type === 7 ? '#61b5c4' : ['#0f4b50', '#17605b', '#258170', '#40937b'][j],
          0,
          y + 0.038,
          0,
          w,
          0.152,
          0.035,
        )
        if (cold) {
          this.cyl(j === 3 ? snow : '#daedff', 0, y + 0.06, 0, w * 0.91, 0.126, 0.02)
          if (j < 3 && this.root.elements[13] > 0.42)
            for (let a = 0; a < 5; a++) {
              const b = a * 1.257 + j * 0.53
              this.ball(
                '#daedff',
                w * 0.565 * Math.cos(b),
                y + 0.018,
                w * 0.565 * Math.sin(b),
                w * 0.28,
                0.022,
                w * 0.28,
              )
            }
        }
        if (orn)
          for (let a = 0; a < 10; a++) {
            const b = a * 0.628 + j * 0.56
            this.ball(
              [red, honey, '#80e7fc'][a % 3],
              w * 0.87 * Math.cos(b),
              y - 0.016 + 0.011 * Math.cos(2 * b),
              w * 0.87 * Math.sin(b),
              0.009,
            )
          }
      }
      if (orn || type === 7) {
        for (let j = 0; j < 5; j++)
          this.cyl(
            honey,
            -0.019 * Math.sin(j * 1.257),
            0.415 + 0.019 * Math.cos(j * 1.257),
            0,
            0.019,
            0.049,
            0,
            j * 1.257,
          )
        this.glow(0, 0.415, 0)
      }
    } else {
      const c =
        type === 3
          ? '#ffa8be'
          : type === 5 || season === 3
            ? '#ea7244'
            : type === 2
              ? '#b8cc69'
              : type === 6
                ? '#69b684'
                : '#74ad62'
      for (let j = 0; j < 6; j++) {
        const a = j * 2.52,
          x = Math.cos(a) * 0.063,
          z = Math.sin(a) * 0.063,
          y = 0.15 + r() * 0.068 + (j === 5 ? 0.066 : 0)
        this.ball(c, x, y, z, 0.079, type === 6 ? 0.135 : 0.082, 0.079)
        if (cold) this.ball(snow, x, y + 0.04, z, 0.081, 0.052, 0.082)
        if (type === 4 && i.born && now - i.born > 86400000) this.ball(red, x * 2, y - 0.025, z * 2, 0.018)
      }
    }
    if (i.born && now - i.born > 7 * 86400000) {
      this.cyl(bark, 0.076, 0.194, 0.051, 0.032, 0.024, 1.3)
      this.ball('#b9f4f6', 0.076, 0.211, 0.05, 0.013)
      if (now - i.born >= 100 * 86400000) this.box('#c68957', -0.04, 0.026, 0.06, 0.084, 0.05, 0.012)
    }
  }
  house(it: Item, cold: boolean, lit: boolean) {
    const k = houses.indexOf(it.kind),
      roof = ['#b93835', '#396491', '#498876', '#9c594d'][it.roof ?? (k === 1 ? 1 : 0)],
      frame = '#79382b',
      walls = k === 1 ? '#f6d8a6' : '#cb7847',
      lamp = lit ? honey : '#5988a0'
    if (k === 8) {
      for (let j = -8; j <= 8; j++) {
        const h = 0.055 - 0.00056 * j * j
        this.box('#ab6945', j * 0.024, h, 0, 0.022, 0.025, 0.14)
        if (!(j % 4)) for (const a of [-1, 1]) this.cyl(bark, j * 0.024, h + 0.023, 0.065 * a, 0.009, 0.103)
      }
      return
    }
    if (k === 4 || k === 6) {
      this.cyl('#ffebcc', 0, 0.165, 0, 0.115, 0.38, 0.56)
      for (let j = 0; j < 3; j++)
        this.cyl(k === 4 ? red : frame, 0, 0.035 + j * 0.122, 0, 0.113 - j * 0.016, k === 4 ? 0.052 : 0.015, 0.96)
      this.cyl(frame, 0, 0.341, 0, 0.099, 0.024)
      this.cyl(lamp, 0, 0.393, 0, 0.068, 0.086)
      this.cyl(roof, 0, 0.475, 0, 0.112, 0.112, 0)
      if (lit) this.glow(0, 0.392, 0.066)
      if (k === 6) this.cyl(frame, 0, 0.28, 0.12, 0.027, 0.08, 1, 0, Math.PI / 2)
      return
    }
    if (k === 3) {
      this.cyl('#e6bd8e', 0, 0.079, 0, 0.153, 0.202)
      this.ball('#50849d', 0, 0.164, 0, 0.158, 0.148, 0.158)
      this.cyl(gold, 0, 0.17, 0, 0.16, 0.022)
      this.cyl('#5a3940', 0.082, 0.306, 0.01, 0.041, 0.218, 1, -0.56)
      this.ball(honey, 0.143, 0.398, 0.01, 0.043)
      return
    }
    if (k === 5) this.root.scale(new V(0.57, 0.57, 0.57))
    if (k === 7) {
      this.cyl(bark, 0, 0.097, 0, 0.066, 0.27)
      this.root.multiply(new M().makeTranslation(0, 0.212, 0))
    }
    this.box('#906449', 0, 0.006, 0, 0.331, 0.08, 0.283)
    this.box(k === 2 ? '#89d7cf' : walls, 0, 0.122, 0, 0.294, 0.183, 0.235)
    for (let j = 0; j < 6; j++) this.box(frame, 0, 0.043 + j * 0.032, 0, 0.302, 0.005, 0.239)
    for (const a of [-1, 1]) {
      this.box(frame, 0.143 * a, 0.123, 0, 0.018, 0.195, 0.248)
      this.box(roof, 0.088 * a, 0.269, 0, 0.272, 0.039, 0.313, -a * 0.748)
      if (cold) this.box(snow, 0.092 * a, 0.292, 0, 0.278, 0.024, 0.328, -a * 0.748)
      this.box(frame, 0.083 * a, 0.261, 0.158, 0.27, 0.022, 0.012, -a * 0.748)
      this.box(frame, 0.155 * a, 0.132, 0, 0.014, 0.107, 0.124)
      this.box(lamp, 0.164 * a, 0.132, 0, 0.011, 0.08, 0.097)
      this.box(frame, 0.171 * a, 0.132, 0, 0.011, 0.088, 0.008)
      if (lit) this.glow(0.166 * a, 0.133, 0)
    }
    this.box(walls, 0, 0.21, 0, 0.202, 0.202, 0.225, 0.785)
    this.cyl(frame, 0, 0.254, 0.12, 0.04, 0.016, 1, 0, Math.PI / 2)
    this.cyl(lamp, 0, 0.254, 0.131, 0.027, 0.009, 1, 0, Math.PI / 2)
    this.box(frame, -0.035, 0.109, 0.133, 0.082, 0.151, 0.032)
    this.box('#367065', -0.035, 0.103, 0.151, 0.06, 0.139, 0.016)
    this.ball(gold, -0.016, 0.097, 0.166, 0.007)
    this.box(frame, 0.073, 0.134, 0.132, 0.102, 0.105, 0.019)
    this.box(lamp, 0.073, 0.134, 0.145, 0.084, 0.087, 0.012)
    this.box(frame, 0.073, 0.134, 0.153, 0.008, 0.09, 0.008)
    this.box(frame, 0.073, 0.13, 0.153, 0.09, 0.008, 0.008)
    this.box(snow, -0.035, 0.041, 0.185, 0.114, 0.022, 0.072)
    if (lit) {
      this.glow(0.073, 0.136, 0.166)
      this.glow(0, 0.257, 0.152)
      this.smoke.push(new V(0.095, 0.4, -0.035).applyMatrix4(this.root))
    }
    this.box('#983d32', 0.095, 0.316, -0.035, 0.055, 0.156, 0.059)
    this.box(cold ? snow : frame, 0.095, 0.391, -0.035, 0.074, 0.025, 0.075)
    if (k === 9 || k === 7) {
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++) {
          this.ball(green, s * 0.168, 0.175, -0.11 + i * 0.058, 0.021, 0.016, 0.035)
          this.ball(i % 2 ? red : honey, s * 0.185, 0.164, -0.11 + i * 0.058, 0.009)
        }
      this.shape('ring', green, -0.035, 0.139, 0.168, 0.024, 0.024, 0.027)
      this.ball(red, -0.035, 0.118, 0.18, 0.009)
      for (let j = -8; j <= 8; j++)
        this.ball(j % 3 === 0 ? red : honey, j * 0.021, 0.336 - Math.abs(j) * 0.019, 0.175, 0.007)
    }
  }
  prop(it: Item, cold: boolean) {
    const j = decor.indexOf(it.kind),
      w = '#b77346',
      p = '#824533'
    if (j === 13) {
      this.tree(it, cold, 0, 0)
      return
    }
    if (j === 0 || j === 21) {
      this.cyl('#35405a', 0, 0.081, 0, 0.009, 0.18)
      this.cyl(gold, 0, 0.151, 0, 0.027, 0.012)
      this.cyl(honey, 0, 0.185, 0, 0.021, 0.059, 1.14)
      this.cyl('#4a4149', 0, 0.23, 0, 0.04, 0.042, 0.12)
      this.glow(0, 0.187, 0)
    } else if (j === 1 || j === 14 || j === 4) {
      const h = j === 1 ? 0.08 : 0.16
      for (const a of [-1, 1]) this.cyl(bark, a * 0.077, h * 0.5, 0, 0.009, h)
      this.box(w, 0, h * 0.89, 0, 0.176, 0.014, 0.018)
      if (j === 1) this.box(w, 0, 0.029, 0, 0.176, 0.014, 0.018)
      if (j === 4) {
        this.box(w, 0, 0.049, 0, 0.082, 0.012, 0.053)
        for (const a of [-1, 1]) this.cyl(bark, a * 0.034, 0.094, 0, 0.003, 0.092)
      }
      if (j === 14) for (let i = -3; i <= 3; i++) this.ball(i % 2 ? red : honey, i * 0.022, 0.127, 0, 0.008)
    } else if ([2, 8, 10, 23].includes(j)) {
      this.box(
        [8, 23].includes(j) ? '#ab988c' : j === 10 ? red : w,
        0,
        j === 2 ? 0.052 : 0.01,
        0,
        0.151,
        0.019,
        0.088,
      )
      if (j === 2) {
        this.box(w, 0, 0.084, -0.038, 0.146, 0.069, 0.016)
        for (const a of [-1, 1]) this.box(bark, 0.052 * a, 0.019, 0, 0.021, 0.059, 0.071)
      }
      if (j === 23) {
        this.cyl(w, 0, 0.08, 0, 0.006, 0.15)
        this.box(snow, 0.02, 0.094, 0, 0.06, 0.07, 0.007, 0.3)
      }
    } else if (j === 3 || j === 6 || j === 26 || j === 27) {
      this.cyl(bark, 0, 0.06, 0, 0.009, 0.142)
      this.box(j === 6 ? w : red, 0.015, 0.12, 0, 0.094, 0.052, j === 3 ? 0.064 : 0.013)
      if (j === 3) this.box(snow, 0.016, 0.116, 0.034, 0.063, 0.009, 0.008)
      if (j === 26) this.cyl(gold, -0.049, 0.134, 0, 0.032, 0.05, 0, 1.57)
    } else if (j === 7) {
      this.ball(snow, 0, 0.045, 0, 0.063)
      this.ball(snow, 0, 0.133, 0, 0.046)
      this.cyl(red, 0, 0.17, 0, 0.064, 0.012)
      this.cyl(red, 0, 0.198, 0, 0.042, 0.059, 0.5)
      this.cyl(red, 0, 0.099, 0, 0.048, 0.017)
      this.cyl('#ff8236', 0, 0.132, 0.057, 0.01, 0.042, 0, 0, Math.PI / 2)
      for (const a of [-1, 1]) this.ball(black, 0.017 * a, 0.145, 0.041, 0.005)
    } else if (j === 9 || j === 12) {
      this.cyl(j === 9 ? '#e69e58' : honey, 0, 0.068, 0, 0.119, 0.174, 0.01)
      if (j === 9) this.box(bark, 0, 0.033, 0.072, 0.069, 0.074, 0.012)
      else this.glow(0, 0.093, 0)
    } else if (j === 15) {
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.055,
          h = i === 1 ? 0.084 : 0.055
        this.box(i === 1 ? red : '#45a39b', x, h * 0.48, 0, 0.055, h, 0.062)
        this.box(gold, x, h * 0.5, 0, 0.011, h + 0.009, 0.064)
        this.box(gold, x, h, 0, 0.06, 0.008, 0.014)
      }
    } else if (j === 20) {
      this.cyl(snow, 0, 0.024, 0, 0.019, 0.058)
      this.cyl(red, 0, 0.071, 0, 0.049, 0.057, 0.09)
    } else if (j === 22) {
      this.shape('ring', green, 0, 0.063, 0, 0.06, 0.06, 0.08)
      this.ball(red, 0, 0.009, 0.024, 0.015)
    } else if ([18, 19, 24, 28].includes(j)) {
      for (let a = 0; a < (j === 28 ? 3 : 1); a++)
        this.ball(
          j === 19 ? '#f69832' : j === 18 ? '#ffcca2' : '#98a2b4',
          0,
          0.022 + a * 0.038,
          0,
          0.057 - a * 0.009,
          0.031,
          0.051,
        )
      if (j === 19) this.cyl(green, 0, 0.053, 0, 0.009, 0.022)
    } else {
      this.cyl(j === 16 ? '#a69591' : w, 0, 0.028, 0, 0.049, 0.069, 1.25)
      this.cyl(p, 0, 0.05, 0, 0.062, 0.01)
      if (j === 5 || j === 25 || j === 11)
        for (let a = -1; a <= 1; a++) this.ball(j === 11 ? snow : red, a * 0.024, 0.084, 0, 0.021)
      if (j === 16) {
        this.box(w, 0, 0.105, 0, 0.013, 0.163, 0.014)
        this.cyl(red, 0, 0.195, 0, 0.096, 0.083, 0)
      }
    }
  }
}
export function animal(index: number, mat: T.Material) {
  const root = new T.Group(),
    body = new T.Group(),
    tail = new T.Group(),
    head = new T.Group(),
    feet: T.Mesh[] = []
  const fur = [snow, '#fff2e0', '#ce8053', '#bc6132', '#efa455', '#cf905c', '#7fbcff', '#82584a'][index]
  const p = new Paint()
  p.ball(fur, 0, 0.057, -0.02, 0.055, 0.054, 0.087)
  p.ball('#ffe7cc', 0, 0.048, 0.032, 0.048, 0.047, 0.041)
  if (index === 7)
    for (let i = 0; i < 18; i++)
      p.cyl(bark, Math.sin(i * 5) * 0.04, 0.096 - i * 0.001, -0.08 + i * 0.005, 0.019, 0.056, 0, Math.sin(i))
  body.add(p.mesh(mat))
  const h = new Paint()
  h.ball(fur, 0, 0, 0, 0.071, 0.061, 0.064)
  h.ball(snow, 0, -0.016, 0.038, 0.065, 0.035, 0.039)
  for (const a of [-1, 1]) {
    if (index === 1) h.ball(snow, a * 0.028, 0.074, 0, 0.021, 0.074, 0.021, -a * 0.16)
    else if (index === 5) h.ball(bark, a * 0.061, 0.003, 0, 0.024, 0.046, 0.023)
    else if (index !== 6) {
      h.cyl(fur, a * 0.042, 0.055, -0.007, 0.031, 0.077, 0.01, -a * 0.25)
      h.cyl('#ef9981', a * 0.043, 0.056, 0.006, 0.019, 0.048, 0.006, -a * 0.25)
    }
    if (index === 2) {
      h.cyl(bark, a * 0.036, 0.091, 0, 0.006, 0.092, 1, -a * 0.22)
      h.cyl(bark, a * 0.056, 0.104, 0, 0.006, 0.042, 1, -a * 0.82)
    }
    h.ball(black, a * 0.033, 0.003, 0.058, 0.007, 0.01, 0.007)
    h.ball(snow, a * 0.034, 0.007, 0.065, 0.0028)
    h.ball('#ffae98', a * 0.046, -0.012, 0.058, 0.01, 0.005, 0.004)
  }
  h.ball(index === 6 ? gold : black, 0, -0.013, 0.078, 0.009, 0.007, 0.007)
  h.cyl(red, 0, -0.048, 0, 0.058, 0.021)
  h.ball(gold, 0.023, -0.056, 0.055, 0.01)
  head.add(h.mesh(mat))
  head.position.set(0, 0.106, 0.034)
  body.add(head)
  const t = new Paint()
  t.ball(index === 0 ? '#e4d9d5' : fur, 0, 0.016, -0.046, 0.037, 0.037, 0.072, 0, 0.34)
  t.ball(snow, 0, 0.043, -0.094, 0.03, 0.03, 0.041, 0, 0.52)
  tail.add(t.mesh(mat))
  tail.position.set(0, 0.052, -0.082)
  body.add(tail)
  for (let i = 0; i < 4; i++) {
    const f = new Paint()
    f.ball(fur, 0, -0.021, 0, 0.017, 0.035, 0.02)
    const foot = f.mesh(mat)
    foot.position.set(i % 2 ? 0.032 : -0.032, 0.052, i < 2 ? -0.058 : 0.018)
    feet.push(foot)
    body.add(foot)
  }
  root.add(body)
  return { root, body, feet, head, tail }
}
