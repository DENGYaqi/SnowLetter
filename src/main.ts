import './style.css'
import { View } from './view.ts'
import {
  newWorld,
  uid,
  advance,
  earn,
  day,
  weather,
  code,
  plants,
  houses,
  decor,
  skies,
  beasts,
  memories,
  milestones,
  places,
  surprises,
  anchors,
  point,
  vec,
  clamp,
  growth,
  DAY,
  type World,
  type Point,
  type Item,
} from './world.ts'
import * as DB from './save.ts'
const paths = {
  sprout: 'M12 22V12C5 13 3 8 3 5c6 0 9 2 9 7m0 4c0-7 4-12 10-13 0 7-3 11-10 12M6 22h12',
  house: 'M2 11 12 3l10 8M5 9v12h14V9M9 21v-7h6v7M16 6V3h3v5',
  star: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10M20 1v5m-2.5-2.5h5M4 17v5m-2.5-2.5h5',
  mail: 'M2 5h20v15H2zM2 6l10 8L22 6M3 19l6-7m6 0 6 7',
  book: 'M12 6C8 3 5 3 2 4v15c4-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15M5 9l4 1m-4 3 4 1',
  snow: 'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M6 19l1-4-4-1m18-4-4-1 1-4',
  sun: 'M18 12a6 6 0 1 0-12 0 6 6 0 0 0 12 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  cloud: 'M6 18a4 4 0 1 1 0-8 6 6 0 0 1 12-1 4.5 4.5 0 0 1 0 9H6',
  rain: 'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 11 1 4 4 0 0 1 1 8M9 14l-2 5m6-4-2 7m6-5-1 3',
  wind: 'M2 8h12a3 3 0 1 0-3-3M4 12h15a3 3 0 0 0 0-6M2 16h11a3 3 0 1 1-3 3',
  music:
    'M9 18V5l11-2v13M9 9l11-2M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M20 16a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
  mute: 'M5 5 20 20M9 18V9m0-4 11-2v12M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
  more: 'M5 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0M21 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  home: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-2.5 5.5L8 16l2.5-5.5z',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  close: 'M5 5l14 14M19 5 5 19',
  ok: 'M4 12l5 5 11-11',
  rotate: 'M4 9a8.5 8.5 0 1 1 1 9M4 3v6h6',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  paw: 'M7 13q5-6 10 0c5 6 1 9-5 7-6 2-10-1-5-7M4 8v2m5-6v2m6-2v2m5 2v2',
}
const $ = (id: string) => document.getElementById(id)!
const esc = (text: unknown) =>
  String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const date = (n: number) => new Date(n).toLocaleDateString('zh-CN')
const dateTime = (n: number) => new Date(n).toLocaleString('zh-CN', { hour12: false })
const icon = (k: string) =>
  k ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[k] + '"/></svg>' : ''
function btn(action: string, label: string, k = '', cls = '', only = false) {
  return (
    '<button type="button" aria-label="' +
    esc(label) +
    '" data-act="' +
    esc(action) +
    '" class="' +
    cls +
    '">' +
    icon(k) +
    (only ? '' : esc(label)) +
    '</button>'
  )
}
const wide = (a: string, l: string, k = '') => btn(a, l, k, 'wide')
const go = (a: string, l: string) => btn(a, l, '', 'primary')
const grid = (html: string) => '<div class="grid">' + html + '</div>'
const rows = (...a: string[]) => '<div class="row">' + a.join('') + '</div>'
const val = (id: string) => ($(id) as HTMLInputElement).value
const weatherIcons = ['sun', 'cloud', 'rain', 'snow', 'wind', 'wind', 'sun', 'star', 'star', 'star']
let world: World,
  view: View,
  offline = false,
  draftTimer = 0,
  toastTimer = 0,
  animating = false
let placing: { kind: string; p: Point; angle: number; id: string; reason: string } | undefined
let selected = '',
  opened = '',
  replacing: World | undefined,
  when = 7,
  chosen = 0,
  expires = 0,
  volume = false
let bg = new Audio(),
  idleTimer = 0,
  firstPhoto: Promise<string> | undefined
bg.loop = true
bg.volume = 0.47
const air = new Audio()
air.loop = true
air.volume = 0.39
function ambient() {
  if (!volume || document.hidden) {
    air.pause()
    return
  }
  const src = view.skyIndex === 2 ? '/breeze0.mp3' : '/breeze13.mp3'
  if (!air.src.endsWith(src)) air.src = src
  if (air.paused) air.play().catch(() => {})
}
const main = document.querySelector('main')!,
  intro = $('intro'),
  overlay = $('overlay'),
  guide = $('guide')
function notice(msg: string) {
  clearTimeout(toastTimer)
  $('toast').textContent = msg
  $('toast').className = 'show'
  toastTimer = window.setTimeout(() => ($('toast').className = ''), 3600)
}
function sound(i = 0) {
  if (volume) {
    const a = new Audio('/bell' + i + '.mp3')
    a.volume = 0.68
    a.play().catch(() => {})
  }
}
function commit() {
  world.revision++
  return DB.save(world).catch((e) => notice(e.message))
}
function panel(name: string, html: string, close = true) {
  opened = name
  main.inert = true
  intro.inert = true
  overlay.hidden = false
  $('panel').innerHTML =
    (close ? btn('close', '关闭', 'close', 'close', true) : '') + '<h2 id="heading">' + esc(name) + '</h2>' + html
  $('panel').scrollTop = 0
}
function hide() {
  if ($('draft')) {
    world.draft = val('draft')
    commit()
  }
  overlay.hidden = true
  main.inert = false
  intro.inert = false
  opened = ''
  $('panel').innerHTML = ''
  wake()
}
function change() {
  advance(world)
  view.refresh()
  hud()
  commit()
}
function wake() {
  clearTimeout(idleTimer)
  main.style.opacity = '1'
  if (!placing && world.story === 2 && !view.reduce)
    idleTimer = window.setTimeout(() => {
      if (!opened) main.style.opacity = '.15'
    }, 15000)
}
function next() {
  if (!world.stars[1]) return ['plant', '种下第一棵树']
  if (!world.stars[2]) return ['build', '给小狐狸安个家']
  if (!world.lit.length) return ['stars', '点亮木屋里的第一盏灯']
  if (world.story < 2) return ['trail', world.story ? '顺着脚印，找找红丝带' : '小狐狸在等你，跟它去看看']
  const letter = world.letters.find((l) => !l.read && l.open <= world.time)
  if (letter) return ['letter:' + letter.id, '你有一封来自过去的信']
  if (world.holidays.length && !world.notes.includes('圣诞花环已领取')) return ['holiday', '红丝带又出现了']
  if (world.seen < day(world) && milestones.some(([d]) => d > world.seen && d <= day(world)))
    return ['diary', '离开时，星球有了新变化']
  return ['home', innerWidth < 700 ? '轻扫旋转  ·  双指缩放' : '拖动旋转  ·  滚轮缩放']
}
function hud() {
  ambient()
  $('title').innerHTML = '<b>' + esc(world.name) + '</b><small>诞生第 ' + (day(world) + 1) + ' 天</small>'
  $('nav').innerHTML =
    btn('weather', skies[view.skyIndex], weatherIcons[view.skyIndex]) +
    btn('music', volume ? '关闭声音' : '开启声音', volume ? 'music' : 'mute', '', true) +
    btn('more', '更多', 'more', '', true)
  $('zoom').innerHTML =
    btn('zoomIn', '放大', 'plus', '', true) +
    btn('zoomOut', '缩小', 'minus', '', true) +
    btn('home', '回正', 'home', '', true)
  if (placing) {
    const m = placing
    guide.textContent = m.reason || '轻点地面选择位置 · ' + m.kind
    guide.dataset.act = 'suggest'
    guide.className = m.reason ? 'warn' : ''
    $('dock').innerHTML =
      btn('cancel', '取消', 'close') +
      btn('turn', '转向', 'rotate') +
      btn('suggest', '找空地', 'home') +
      btn('place', m.kind === '信件' ? '埋下' : '放这里', 'ok', 'yes')
  } else {
    const [action, label] = next()
    guide.textContent = label
    guide.dataset.act = action
    guide.className = action === 'home' ? 'plain' : ''
    $('dock').innerHTML =
      btn('plant', '种植', 'sprout') +
      btn('build', '建造', 'house') +
      btn('stars', '星空', 'star') +
      btn('letters', '写信', 'mail') +
      btn('book', '手册', 'book')
  }
}
function birth() {
  panel(
    '星球诞生证明',
    '<div class="mid"><h2>' +
      esc(world.name) +
      '</h2><small>' +
      code(world) +
      '</small></div>' +
      [
        ['诞生时间', dateTime(world.birth)],
        ['地貌', '海湾 · 山谷 · 群岛'],
        ['初始居民', '小白狐'],
        ['卫星', '1 颗'],
      ]
        .map(([a, b]) => '<div class="line"><span>' + a + '</span><b>' + b + '</b></div>')
        .join('') +
      '<p class="mid script">从今天开始，<br>这里的一切都交给你了。</p>' +
      go('close', '回到我的世界') +
      rows(btn('rename', '改名字'), btn('certificate', '保存证明')),
  )
}
function nameWorld() {
  panel(
    world.name ? '给星球改名' : '它还没有名字',
    '<p class="mid">你愿意给它取一个吗？</p><input id="name" maxlength="12" placeholder="例如，晚灯" aria-label="星球名字" value="' +
      esc(world.name) +
      '">' +
      go('named', world.name ? '就叫这个名字' : '让它记住这个名字') +
      wide('random', '帮我想一个名字'),
    !!world.name,
  )
}
function introScreen() {
  main.hidden = true
  intro.hidden = false
  intro.className = ''
  intro.innerHTML =
    '<div class="introtype"><span class="kicker">A WORLD OF YOUR OWN</span>在你打开这份礼物之前，<br>这里什么都没有。</div><button id="touch" aria-label="让世界诞生">✦</button><div class="lead">把手指放在这束光上</div><button class="minor" data-act="restore">' +
    (DB.card ? '我有恢复码' : '我有星球备份') +
    '</button>'
  $('touch').onpointerdown = () => {
    $('touch').style.transform = 'scale(1.19)'
    startBirth()
  }
  $('touch').onclick = startBirth
}
async function startBirth() {
  if (animating) return
  animating = true
  try {
    if (DB.card && !DB.recovery) {
      world = await DB.claim()
      if (view.s.seed !== world.seed) {
        world.stage = 1
        await DB.save(world, false)
        location.reload()
        return
      }
    }
    world.stage = 1
    await commit()
    playIntro()
  } catch (e) {
    notice(String(e))
    animating = false
  }
}
function playIntro() {
  animating = true
  intro.className = 'born'
  intro.hidden = false
  intro.innerHTML = '<div class="introtype"></div><button class="minor" data-act="skip">跳过</button>'
  const start = performance.now(),
    duration = view.reduce ? 900 : 9700
  function frame(t: number) {
    if (!animating) return
    const f = clamp((t - start) / duration)
    view.phase = f
    view.rot.setFromAxisAngle(vec([0, 1, 0]), -2.6 * (1 - f) ** 2)
    if (f > 0.62 && !intro.querySelector('.introtype')!.textContent)
      intro.querySelector('.introtype')!.innerHTML = '现在，因为你的到来，<br>一个世界诞生了。'
    if (f < 1) requestAnimationFrame(frame)
    else finish()
  }
  requestAnimationFrame(frame)
}
function finish() {
  animating = false
  view.phase = 1
  view.home()
  intro.hidden = true
  world.stage = 2
  commit()
  nameWorld()
}
function statusOf(k: string, p: Point, a: number, id: string) {
  const n = vec(p)
  if (world.letters.some((l) => vec(l.p).distanceTo(n) < (houses.includes(k) ? 0.19 : 0.09)))
    return '这里已经有一封信了'
  if (k === '信件') return view.land.safe(n, '邮箱', world.items, a, id)
  return view.land.safe(n, k, world.items, a, id)
}
function ghost(k: string, p: Point, a = 0, id = '') {
  const reason = statusOf(k, p, a, id)
  placing = { kind: k, p, angle: a, id, reason }
  view.preview(p, k, a, !reason)
  hud()
}
function suggest(k: string, id = '', a = 0) {
  const home = houses.includes(k) ? [0.07, 0.62] : [-0.31, 0.48]
  let p = point(home[0], home[1])
  for (let j = 0; j < 1300; j++) {
    const d = 0.08 * Math.sqrt(j)
    p = point(home[0] + Math.sin(j * 2.4) * d, clamp(home[1] + Math.cos(j * 2.4) * d, -1.5, 1.5))
    if (!statusOf(k, p, a, id)) break
  }
  ghost(k, p, a, id)
  view.focus(p, 1.34)
}
function cancel() {
  placing = undefined
  view.preview()
  hud()
}
function place() {
  if (!placing) return
  const { p, angle, kind, id, reason } = placing
  if (reason) {
    notice(reason + '，可点「找空地」。')
    return
  }
  if (kind === '信件') {
    const at = Math.max(world.time, Date.now())
    const open = when > 10000 ? when : at + when * DAY
    if (open <= at) return notice('请重新选择未来的日期。')
    view.preview()
    view.effects()
    world.letters.push({
      id: uid(),
      p,
      text: world.draft,
      open,
      born: at,
      sky: world.name + ' · ' + skies[view.skyIndex],
      photo: view.photo(),
    })
    world.draft = ''
    earn(world, 6)
    sound(3)
    notice('信已埋好，' + date(open) + ' 再来看看。')
  } else {
    const prev = world.items.find((t) => t.id === id)
    if (prev) {
      prev.p = p
      prev.angle = angle
    } else {
      if (world.items.length >= 240) return notice('这颗星球已经住满了，先收回一些摆件吧。')
      world.items.push({ p, angle, id: uid(), kind, born: world.time })
      if (kind === '花环' && world.holidays.length) world.notes.unshift('圣诞花环已领取')
      if (plants.includes(kind) && plants.indexOf(kind) < 8) earn(world, 1)
      if (houses.includes(kind)) earn(world, 2)
    }
    sound(plants.includes(kind) ? 1 : 2)
    notice(prev ? '搬好啦' : kind + '已安家')
  }
  cancel()
  change()
  view.home()
}
function catalog(type: string) {
  const list = type === 'plant' ? plants : type === 'build' ? houses : decor
  const hint =
    type === 'plant'
      ? '选一种植物，再轻点草地。树木会随现实时间长大。'
      : '预览后可以转向、换位置。放好以后，还能点它搬家。'
  panel(
    type === 'plant' ? '种下一点春天' : type === 'build' ? '建一间小屋' : '布置你的世界',
    '<small>' +
      hint +
      '</small>' +
      grid(
        list
          .map((k, j) =>
            btn(
              'add:' + k,
              k,
              type === 'plant' ? (j > 7 ? 'star' : 'sprout') : type === 'build' ? 'house' : 'star',
            ),
          )
          .join(''),
      ) +
      (type === 'plant'
        ? ''
        : wide(type === 'build' ? 'decor' : 'build', type === 'build' ? '更多装饰 · 30 种' : '回到建筑')),
  )
}
function inspect(it: Item) {
  selected = it.id
  const isTree = plants.includes(it.kind),
    isHome = houses.includes(it.kind)
  panel(
    it.kind,
    '<p class="mid">' +
      date(it.born) +
      ' 来到这颗星球</p>' +
      (isTree
        ? '<p class="mid">' +
          ['幼苗', '树苗', '成长中', '已长成'][[0.26, 0.45, 0.72, 1].indexOf(growth(it, world.time))] +
          '</p>' +
          wide('water', '浇水 · 让它快长一点')
        : '') +
      (isHome
        ? rows(btn('roof', '屋顶换色'), btn('lamp', it.light === false ? '开灯' : '切换灯光')) +
          wide('autoLamp', '跟随昼夜')
        : '') +
      rows(btn('move', '移动', 'home'), btn('turnItem', '转向', 'rotate')) +
      wide('remove', '收回'),
  )
}
function pet(i: number) {
  chosen = i
  const kind = beasts[i],
    v = world.visits[kind] || 0
  panel(
    world.friends[kind] || kind,
    '<p class="mid">你们打过 ' +
      v +
      ' 次招呼。</p><p>' +
      [
        '它把松果放在你的脚边，轻轻摇了摇尾巴。',
        '它从草丛里探出两只长耳朵。',
        '小鹿悄悄靠近，闻了闻你的手。',
        '猜猜它把橡果藏在了哪里？',
        '它在窗台上晒了一个下午的太阳。',
        '它想和你一起跑过整片草地。',
        '它带来了一片蓝色的羽毛。',
        '它慢慢舒展开来，露出柔软的小肚皮。',
      ][i] +
      '</p>' +
      go('hello', v ? '摸摸它' : '和它打招呼') +
      wide('petName', '取个名字') +
      (i === 0 && world.lit.length && world.story < 2 ? wide('trail', '跟它去找礼物') : ''),
  )
}
function starPage() {
  let a = ''
  for (let j = 0; j < 3; j++) {
    a +=
      '<div>' +
      ['归途', '森林', '拥抱'][j] +
      ' · ' +
      world.lit.filter((i) => Math.floor(i / 4) === j).length +
      ' / 4</div>'
    for (let i = j * 4; i < j * 4 + 4; i++)
      a += btn(
        'star:' + i,
        world.lit.includes(i) ? '✦' : world.stars[i] ? '✧' : '·',
        '',
        world.lit.includes(i) ? 'shining' : world.stars[i] ? '' : 'dim',
      ).replace('aria-label="', 'aria-label="' + memories[i])
  }
  const i = world.stars.findIndex((v, i) => v && !world.lit.includes(i))
  panel(
    '记忆星空',
    '<div class="starfield">' +
      a +
      '</div><small>每颗星星都记得一件事。轻点它，看看那天发生了什么。</small>' +
      (i < 0 ? '' : go('star:' + i, world.lit.length ? '点亮「' + memories[i] + '」' : '把第一颗星送进窗户')),
  )
}
function lightStar(i: number) {
  if (!world.stars[i]) return notice('等你完成「' + memories[i] + '」，它就会发光。')
  if (world.lit.includes(i)) return notice(date(world.stars[i]) + ' · ' + memories[i])
  world.lit.push(i)
  sound()
  if (world.lit.length === 1) {
    view.hour = 20
    const home = world.items.find((t) => houses.includes(t.kind))
    if (home) view.focus(home.p, 1.17)
    else view.home()
    notice(home ? '一盏灯亮了。窗前有个小小的身影。' : '第一颗星记住了你的名字。')
  } else notice('又一段记忆升上了星空。')
  hide()
  change()
}
function gift() {
  const first = world.story < 2
  world.story = 2
  earn(world, 5)
  sound(3)
  change()
  if (first && !world.photo) {
    firstPhoto = portrait().then((p) => {
      world.photo = p
      commit()
      return p
    })
  }
  panel(
    '给找到它的你',
    '<div class="script">今天，大家都在这间屋子里找礼物。\n\n我不知道最后会是谁找到这张卡片，所以也不知道该为你准备什么。\n\n想了很久，决定送你一个世界。\n\n你可以在这里种一棵树，盖一间房子，也可以什么都不做，只是偶尔回来看看雪。\n\n希望以后，无论你去了多远的地方，总有一扇窗，会为你亮着。\n\n圣诞快乐。</div><div class="sign">—— 那个系红丝带的人</div>' +
      (first ? go('memory', '留下今晚的样子') : go('close', '收好这封信')),
    !first,
  )
}
async function portrait() {
  view.home()
  await new Promise((r) => setTimeout(r, 1050))
  view.rot.identity()
  view.zoom = 1
  view.des = 1
  await new Promise(requestAnimationFrame)
  return view.photo()
}
function weatherPanel() {
  panel(
    '今天的天空',
    grid(skies.map((k, i) => btn('sky:' + i, k, weatherIcons[i], view.skyIndex === i ? 'active' : '')).join('')) +
      '<select id="duration" aria-label="天气持续时间">' +
      ['保持到下次打开', '10 分钟', '1 小时', '一直保持']
        .map((x, i) => '<option value="' + i + '" ' + (expires === i ? 'selected' : '') + '>' + x + '</option>')
        .join('') +
      '</select>' +
      wide('sky:-1', '恢复自然天气') +
      '<h3>光线</h3>' +
      grid(
        ['日出', '白昼', '黄昏', '夜色', '当地时间']
          .map((x, j) => btn('hour:' + [6, 12, 17.8, 21, -1][j], x))
          .join(''),
      ) +
      '<small>切换光线只改变眼前的景色，信件和植物按现实时间推进。</small>',
  )
}
function book() {
  panel(
    '星球手册',
    grid(
      [
        ['diary', '日记', 'book'],
        ['album', '相册', 'camera'],
        ['friends', '居民', 'paw'],
        ['objects', '布置', 'house'],
        ['birth', '诞生证明', 'star'],
        ['letters', '时间胶囊', 'mail'],
      ]
        .map((v) => btn(...(v as [string, string, string])))
        .join(''),
    ) +
      '<h3>走到星球的另一面</h3>' +
      grid(places.map((k, i) => btn('go:' + i, i === 4 ? world.island : k)).join('')) +
      wide('island', '为小岛取名') +
      '<h3>拾到的宝物 · ' +
      world.found.length +
      ' / 20</h3><small>转动星球，轻点地面闪烁的金光。每找到一件，都可以把它留在这里。</small>' +
      grid(surprises.map((k, i) => btn('go:' + i, world.found.includes(i) ? k : '✧ ' + (i + 1))).join('')) +
      (world.story === 2 ? wide('gift', '重读圣诞来信') : ''),
  )
}
function journal() {
  const d = day(world),
    m = milestones.filter(([n]) => n <= d).reverse()
  if (d >= 30 && world.seen < 30) {
    world.weather = 8
    world.until = -1
    view.hour = 21
    view.refresh()
  }
  world.seen = d
  commit()
  hud()
  panel(
    '星球日记',
    m.map(([n, x]) => '<h3>第 ' + (n + 1) + ' 天</h3><p>' + x + '</p>').join('') +
      world.notes.map((n) => '<p>' + esc(n) + '</p>').join('') +
      '<h3>最初的一天</h3><p>' +
      date(world.birth) +
      '，你给它取了名字。</p>' +
      wide('album', '看看成长的样子'),
  )
}
function letters() {
  panel(
    '时间胶囊',
    go('write', world.draft ? '继续写信' : '写给未来的自己') +
      '<small>信件按本机时间到期，改动系统日期可能提前开启。请导出加密备份，避免清除网页数据或换机后丢失。</small>' +
      world.letters
        .map((l, i) =>
          wide(
            'letter:' + l.id,
            '第 ' + (i + 1) + ' 封 · ' + (l.open <= world.time ? '拆信' : date(l.open) + ' 开启'),
            'mail',
          ),
        )
        .join('') +
      wide('backup', '备份我的世界'),
  )
}
function writeLetter() {
  panel(
    '给未来的自己',
    '<textarea id="draft" maxlength="2000" aria-label="信件正文" placeholder="亲爱的未来的我，今天我收到了一颗星球……">' +
      esc(world.draft) +
      '</textarea><small>草稿会自动保存在本机。最多 2000 字。</small><select id="when" aria-label="开启时间"><option value="7">7 天以后</option><option value="30">30 天以后</option><option value="100">100 天以后</option><option value="365">一年以后</option><option value="xmas">下一个圣诞节</option><option value="custom">自定义日期</option></select><input type="date" hidden id="date" aria-label="日期">' +
      go('bury', '折好信纸，选择地点'),
  )
  $('when').onchange = () => ($('date').hidden = val('when') !== 'custom')
  $('draft').oninput = () => {
    world.draft = val('draft')
    clearTimeout(draftTimer)
    draftTimer = window.setTimeout(commit, 450)
  }
}
function openLetter(id: string) {
  const l = world.letters.find((t) => t.id === id)!
  view.focus(l.p, 1.6)
  if (l.open > world.time)
    return panel(
      '还在等你',
      '<p>这封信埋于 ' +
        date(l.born) +
        '，会在 ' +
        dateTime(l.open) +
        ' 开启。</p>' +
        go('close', '去看埋信的地方'),
    )
  l.read = true
  commit()
  hud()
  panel(
    '来自过去的信',
    '<small>' +
      date(l.born) +
      ' · ' +
      esc(l.sky) +
      '</small><div class="script">' +
      esc(l.text) +
      '</div>' +
      (l.photo ? '<img alt="封存当天" src="' + l.photo + '">' : '') +
      go('write', '给未来再写一封'),
  )
}
function more() {
  panel(
    '星球设置',
    rows(
      btn('camera', '拍照', 'camera'),
      btn('album', '相册', 'book'),
      btn('birth', '星球名字', 'star'),
      btn('music', volume ? '关闭声音' : '开启声音', volume ? 'music' : 'mute'),
      btn('backup', '备份与迁移', 'mail'),
      btn('restore', '恢复星球', 'rotate'),
    ) +
      '<h3>画质</h3>' +
      grid(
        ['流畅', '标准', '精美']
          .map((k, i) => btn('quality:' + i, k, '', view.quality === i ? 'active' : ''))
          .join(''),
      ) +
      '<small>' +
      (!view.renderer ? '正在使用轻量画面。' : '持续卡顿时会自动调低画质。') +
      '</small>' +
      '<h3>存档与离线</h3><small>' +
      esc(DB.status) +
      '<br>' +
      (offline ? '基础资源已缓存，可尝试离线重开。' : '离线资源尚未就绪，重新打开可能需要网络。') +
      '<br>清除站点数据会移除本机存档。请单独保存备份与密码。</small>' +
      (DB.card
        ? wide('sync', '立即同步') + wide('showKey', '查看恢复码')
        : wide('switch', DB.look ? '从头拆一份礼物' : '看看「晚灯」的雪夜')) +
      wide('help', '操作说明'),
  )
}
function download(url: string, name: string) {
  const a = document.createElement('a')
  a.download = name
  a.href = url
  a.click()
}
function shot(src: string, title = '星球纪念照') {
  panel(
    title,
    '<img id="picture" src="' +
      src +
      '" alt="' +
      title +
      '">' +
      go('download', '保存图片') +
      '<small>微信中也可以长按图片保存。</small>',
  )
}
function album() {
  const a = [world.photo, world.week, world.month]
  panel(
    '星球相册',
    go('camera', '拍下眼前的星球') +
      (world.photo
        ? '<h3>第一晚</h3><img alt="第一晚" src="' + world.photo + '">' + wide('compare', '对比现在的星球')
        : '<p>小狐狸的礼物里藏着第一张照片。</p>') +
      a
        .slice(1)
        .map((v, j) => (v ? '<h3>' + ['第一周', '第一个月'][j] + '</h3><img alt="纪念照" src="' + v + '">' : ''))
        .join('') +
      wide('certificate', '保存出生证明'),
  )
}
function certificate() {
  const a = document.createElement('canvas'),
    c = a.getContext('2d')!
  a.width = 900
  a.height = 1250
  const bg = c.createLinearGradient(0, 0, 0, 1250)
  bg.addColorStop(0, '#121c39')
  bg.addColorStop(1, '#285174')
  c.fillStyle = bg
  c.fillRect(0, 0, 900, 1250)
  c.textAlign = 'center'
  c.strokeStyle = '#dbb780'
  c.lineWidth = 2
  c.strokeRect(40, 40, 820, 1170)
  c.strokeRect(49, 49, 802, 1152)
  c.fillStyle = '#ffdfa5'
  c.font = '54px serif'
  c.fillText('✧   星 球 诞 生 证 明   ✧', 450, 172)
  c.drawImage(view.sky, 0, 0, 900, 1250)
  for (const layer of [view.canvas, view.fx]) {
    const sc = 246 / view.rad / view.zoom
    c.drawImage(layer, 450 - view.cx * sc, 492 - view.cy * sc, view.w * sc, view.h * sc)
  }
  c.font = 'bold 56px serif'
  c.fillText(world.name, 450, 867, 750)
  c.font = '30px Georgia'
  c.fillText(code(world), 450, 939)
  c.font = '28px serif'
  c.fillText(dateTime(world.birth), 450, 996)
  c.fillText('从今天开始，这里的一切都交给你了。', 450, 1120)
  shot(a.toDataURL('image/jpeg', 0.93), '星球诞生证明')
}
function restore() {
  panel(
    '找回星球',
    (DB.card
      ? '<input id="owner" placeholder="领取时保存的恢复码" autocomplete="off">' +
        wide('recover', '从加密同步恢复')
      : '') +
      '<h3>导入备份</h3><input id="file" type="file" accept=".snow,.txt"><textarea id="paste" placeholder="也可以粘贴备份文本"></textarea><input id="password" type="password" placeholder="备份密码">' +
      go('import', '检查备份') +
      (!DB.card && world.stage === 3 ? wide('previous', '查看上一次历史存档') : ''),
  )
}
function confirmRestore(s: World | null) {
  if (!s) return notice('还没有历史存档')
  if (DB.card && DB.recovery && s.seed !== world.seed) return notice('这份备份属于另一颗星球。')
  replacing = s
  panel(
    '确认恢复',
    '<p>' +
      esc(s.name) +
      ' · ' +
      code(s) +
      '</p><p>' +
      dateTime(s.time) +
      '<br>' +
      s.items.length +
      ' 件布置 · ' +
      s.letters.length +
      ' 封信</p><small>将替换当前进度，恢复前建议先导出当前星球。</small>' +
      go('replace', '确认恢复这个版本') +
      wide('close', '保留当前进度'),
  )
}
function mapItem(id: string) {
  const it = world.items.find((it) => it.id === id)
  if (it) return inspect(it)
  if (id === 'gift') return gift()
  if (id === 'holiday')
    return panel(
      '又一个圣诞节',
      '<p>还记得最初的那根红丝带吗？小狐狸把它系在了今年的礼物上。圣诞快乐。</p>' + go('add:花环', '挂上纪念花环'),
    )
  if (id.startsWith('memory')) return lightStar(Number(id.slice(6)))
  if (id.startsWith('pet')) return pet(Number(id.slice(3)))
  if (id.startsWith('find')) {
    const i = Number(id.slice(4))
    if (!world.found.includes(i)) {
      world.found.push(i)
      world.notes.unshift(date(world.time) + ' · 发现了' + surprises[i])
      sound()
      change()
    }
    return panel(
      '拾到' + surprises[i],
      '<p class="mid">这是你发现的第 ' +
        world.found.length +
        ' 件宝物。<br>已经收进星球手册。</p>' +
        go('souvenir:' + i, '放一件纪念摆设') +
        wide('close', '继续寻找'),
    )
  }
  if (world.letters.some((t) => t.id === id)) openLetter(id)
}
async function act(action: string) {
  wake()
  const [a, v] = action.split(':'),
    n = Number(v),
    it = world.items.find((x) => x.id === selected)!
  switch (a) {
    case 'close':
      replacing = undefined
      hide()
      break
    case 'skip':
      finish()
      break
    case 'random':
      ;($('name') as HTMLInputElement).value = ['晚灯', '小满', '枕星湾', '月光屿', '眠雪', '山茶', '晴川'][
        Math.floor(Math.random() * 7)
      ]
      break
    case 'named': {
      const name = val('name').trim()
      if (!name) return notice('给它起一个名字吧')
      const first = world.stage !== 3
      world.name = name
      world.stage = 3
      earn(world, 0)
      sound()
      main.hidden = false
      change()
      birth()
      if (first && DB.card) notice('请在设置里单独保存你的恢复码。')
      break
    }
    case 'rename':
      nameWorld()
      break
    case 'birth':
      birth()
      break
    case 'certificate':
      certificate()
      break
    case 'home':
      view.home()
      break
    case 'zoomIn':
      view.des = clamp(view.des * 1.4, 0.76, 3.9)
      break
    case 'zoomOut':
      view.des = clamp(view.des / 1.4, 0.76, 3.9)
      break
    case 'more':
      more()
      break
    case 'weather':
      weatherPanel()
      break
    case 'sky': {
      expires = Number(val('duration'))
      world.weather = n
      world.until = expires === 0 ? -1 : expires === 3 ? 0 : Date.now() + (expires === 1 ? 600000 : 3600000)
      if (n === 3) earn(world, 4)
      if (n === 6) earn(world, 8)
      if ([7, 8, 9].includes(n)) view.hour = 21
      hide()
      change()
      notice(
        n === -1
          ? '恢复星球的自然天气'
          : skies[n] + ' · ' + ['下次打开时恢复', '十分钟后恢复', '一小时后恢复', '保持'][expires],
      )
      break
    }
    case 'hour':
      view.look = false
      view.hour = n
      hide()
      view.refresh()
      break
    case 'music':
      volume = !volume
      if (volume) {
        bg.src = '/lantern.mp3'
        try {
          await bg.play()
        } catch {
          volume = false
          notice('当前环境无法播放，请检查声音权限。')
        }
      } else bg.pause()
      hud()
      if (opened) more()
      break
    case 'plant':
    case 'build':
    case 'decor':
      catalog(a)
      break
    case 'add':
      hide()
      suggest(v)
      break
    case 'souvenir':
      hide()
      suggest(decor[n + 5])
      break
    case 'place':
      place()
      break
    case 'turn':
      if (placing) ghost(placing.kind, placing.p, placing.angle + Math.PI / 6, placing.id)
      break
    case 'cancel':
      cancel()
      break
    case 'suggest':
      if (placing) suggest(placing.kind, placing.id, placing.angle)
      break
    case 'water':
      it.bonus = (it.bonus || 0) + 3600000
      hide()
      change()
      notice('阳光落在了叶尖。')
      break
    case 'turnItem':
      it.angle += Math.PI / 4
      hide()
      change()
      break
    case 'roof':
      it.roof = ((it.roof || 0) + 1) % 4
      hide()
      change()
      break
    case 'lamp':
      it.light = !(it.light ?? (world.lit.length > 0 && (view.night || view.cold || world.story < 2)))
      hide()
      change()
      break
    case 'autoLamp':
      it.light = undefined
      hide()
      change()
      break
    case 'move':
      hide()
      ghost(it.kind, it.p, it.angle, it.id)
      view.focus(it.p)
      break
    case 'remove':
      panel(
        '收回' + it.kind,
        '<p>这里将留出一块空地。树木重新种植会从幼苗开始。</p>' +
          go('removed', '确认收回') +
          wide('close', '保留'),
      )
      break
    case 'removed':
      world.items = world.items.filter((t) => t !== it)
      hide()
      change()
      break
    case 'stars':
      starPage()
      break
    case 'star':
      lightStar(n)
      break
    case 'trail':
      if (!world.story) {
        world.story = 1
        change()
        view.follow(0, anchors[2])
        view.focus(anchors[2], 1.44)
        notice('松树后面有一段红丝带，轻点礼物盒。')
      } else return gift()
      hide()
      break
    case 'gift':
      gift()
      break
    case 'holiday':
      mapItem('holiday')
      break
    case 'memory':
      hide()
      world.photo ||= await (firstPhoto || portrait())
      commit()
      shot(world.photo, '世界记住了这一天')
      break
    case 'book':
      book()
      break
    case 'diary':
      journal()
      break
    case 'go':
      hide()
      view.focus(view.land.treasures[n], 1.67)
      break
    case 'island':
    case 'petName':
      panel(
        a === 'island' ? '给小岛取名' : '给它取名',
        '<input maxlength="10" id="nick" placeholder="写下它的名字">' +
          go(a === 'island' ? 'isNamed' : 'petNamed', '就叫这个吧'),
      )
      break
    case 'isNamed':
    case 'petNamed': {
      const t = val('nick').trim()
      if (!t) return notice('写下一个名字吧')
      if (a === 'isNamed') world.island = t
      else world.friends[beasts[chosen]] = t
      hide()
      change()
      break
    }
    case 'hello': {
      const k = beasts[chosen]
      world.visits[k] = (world.visits[k] || 0) + 1
      earn(world, 3)
      hide()
      sound(1)
      change()
      view.follow(chosen, anchors[0])
      notice((world.friends[k] || k) + '记住了你的气息。')
      break
    }
    case 'friends':
      panel(
        '星球居民',
        view.walkers.map((w, i) => wide('friend:' + i, world.friends[beasts[i]] || beasts[i], 'paw')).join('') +
          '<small>随着树林和星球一起长大，新的居民会陆续到来。</small>',
      )
      break
    case 'friend':
      view.focus(view.walkers[n].p.toArray(), 2)
      pet(n)
      break
    case 'objects':
      panel(
        '我的布置',
        world.items.map((o, i) => wide('see:' + i, o.kind + ' · ' + date(o.born))).join('') ||
          '<p>给它种下第一棵树吧。</p>',
      )
      break
    case 'see':
      view.focus(world.items[n].p, 1.83)
      inspect(world.items[n])
      break
    case 'letters':
      letters()
      break
    case 'write':
      writeLetter()
      break
    case 'letter':
      openLetter(v)
      break
    case 'bury': {
      if (!val('draft').trim()) return notice('还没有写下想说的话。')
      const y = new Date().getFullYear(),
        xmas = new Date(y, 11, 25, 8).getTime()
      when =
        val('when') === 'custom'
          ? new Date(val('date') + 'T08:00').getTime()
          : val('when') === 'xmas'
            ? xmas > Date.now()
              ? xmas
              : new Date(y + 1, 11, 25, 8).getTime()
            : Number(val('when'))
      if (!when || (when > 10000 && when <= Date.now())) return notice('请选择未来的日期。')
      hide()
      suggest('信件')
      break
    }
    case 'camera':
      hide()
      shot(view.photo())
      break
    case 'album':
      album()
      break
    case 'compare': {
      hide()
      const now = await portrait()
      panel(
        '那晚与今天',
        '<div style="position:relative"><img src="' +
          now +
          '" alt="今天"><img id="before" alt="第一晚" style="position:absolute;inset:0;clip-path:inset(0 50% 0 0)" src="' +
          world.photo +
          '"></div><input id="slider" aria-label="对比" type="range"><small class="mid">左右拖动，左边是第一晚，右边是现在。</small>',
      )
      $('slider').oninput = () =>
        ($('before').style.clipPath = 'inset(0 ' + (100 - Number(val('slider'))) + '% 0 0)')
      break
    }
    case 'download':
      download(($('picture') as HTMLImageElement).src, world.name + '-纪念.jpg')
      break
    case 'quality':
      view.quality = n
      view.resize()
      view.refresh(true)
      hide()
      break
    case 'backup':
      if (!crypto.subtle) notice('局域网试玩请使用独立的备份密码。')
      panel(
        '带走你的世界',
        '<small>备份包含私人信件。请单独记住密码，遗失后无法解密。文件和复制文本任选一种保存。</small><input id="password" type="password" placeholder="至少 8 位密码"><input id="again" type="password" placeholder="再次输入密码">' +
          go('export', '生成加密备份'),
      )
      break
    case 'export': {
      if (val('again') !== val('password')) return notice('两次输入的密码不同。')
      notice('正在加密，请稍候…')
      const data = await DB.pack(world, val('password'))
      $('toast').className = ''
      panel(
        '加密备份已生成',
        go('exportFile', '保存备份文件') +
          wide('copy', '复制备份文本') +
          '<textarea readonly id="backupText" aria-label="加密备份文本"></textarea><small>请保存在手机文件或私人备忘录中。</small>',
      )
      $('backupText').textContent = data
      break
    }
    case 'exportFile': {
      const url = URL.createObjectURL(new Blob([val('backupText')], { type: 'text/plain' }))
      download(url, code(world) + '.snow')
      setTimeout(() => URL.revokeObjectURL(url), 15000)
      break
    }
    case 'copy':
      try {
        await navigator.clipboard.writeText(val('backupText'))
        notice('已复制')
      } catch {
        ;($('backupText') as HTMLTextAreaElement).select()
        notice('长按文本复制')
      }
      break
    case 'restore':
      restore()
      break
    case 'recover':
      if (!/^[0-9a-f]{32}$/.test(val('owner').trim())) return notice('请完整输入 32 位恢复码。')
      if (world.stage) await DB.protect(world)
      await DB.claim(val('owner').trim())
      location.reload()
      break
    case 'import': {
      const f = ($('file') as HTMLInputElement).files?.[0],
        p = val('password')
      confirmRestore(await DB.unpack(f ? await f.text() : val('paste'), p))
      break
    }
    case 'previous':
      confirmRestore(await DB.previous())
      break
    case 'replace':
      if (replacing) {
        if (world.stage) await DB.protect(world)
        if (DB.card && !DB.recovery) await DB.claim(undefined, replacing)
        else await DB.save(replacing)
        world = replacing
        if (DB.card) await DB.upload(replacing)
        location.reload()
      }
      break
    case 'sync':
      await DB.upload(world)
      more()
      break
    case 'showKey':
      panel(
        '恢复你的星球',
        '<small>请单独保管这串恢复码。它和原卡片一起可找回最近同步的世界。不要发给别人。</small><textarea readonly id="backupText">' +
          esc(DB.recovery) +
          '</textarea>' +
          go('copy', '复制恢复码'),
      )
      break
    case 'switch':
      location.href = DB.look ? '/' : '/?look=1'
      break
    case 'help':
      panel(
        '怎样照顾这颗星球',
        '<p>拖动旋转，双指或滚轮缩放。轻点地表金光、居民或建筑，可以找到各自的小秘密。</p><p>选择布置后，轻点地面更换落点，再点「放这里」。点右边的指南针回正。</p><p>天亮天黑跟随设备。雪天快速拨动玻璃球，看看雪花会去哪里。</p><p>你不用每天来，一棵树会自己长大。</p>',
      )
      break
  }
}
function bind() {
  document.addEventListener('click', (event) => {
    const key = (event.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act
    if (key) act(key).catch((e) => notice(e.message))
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && opened && $('panel').querySelector('.close')) hide()
    else if (e.key === 'Enter' && $('name') && document.activeElement === $('name')) act('named')
  })
  const f = $('field'),
    fingers = new Map<number, { x: number; y: number }>()
  let drag = false,
    startX = 0,
    startY = 0,
    previous = 0,
    release = 0,
    time = 0,
    lastTap = 0
  const distance = () => {
    const [a, b] = [...fingers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  f.onpointerdown = (e) => {
    if (opened || world.stage !== 3) return
    wake()
    f.setPointerCapture(e.pointerId)
    view.goal = undefined
    view.vx = view.vy = 0
    const x = e.clientX,
      y = e.clientY
    fingers.set(e.pointerId, { x, y })
    if (fingers.size === 1) {
      drag = false
      startX = x
      startY = y
      time = performance.now()
      release = 0
    } else if (fingers.size === 2) {
      drag = true
      previous = distance()
    }
  }
  f.onpointermove = (e) => {
    const old = fingers.get(e.pointerId)
    if (!old) return
    const x = e.clientX,
      y = e.clientY
    fingers.set(e.pointerId, { x, y })
    if (fingers.size === 2) {
      const d = distance()
      view.des = clamp((view.des * d) / Math.max(1, previous), 0.76, 3.9)
      previous = d
      return
    }
    if (fingers.size !== 1 || (!drag && Math.hypot(startX - x, startY - y) < 8)) return
    drag = true
    release = performance.now()
    const a = (x - old.x) / view.u,
      b = (y - old.y) / view.u
    view.rotate(a, b)
    view.vx = clamp(a * 0.38, -0.09, 0.09)
    view.vy = clamp(b * 0.38, -0.09, 0.09)
  }
  f.onpointerup = (e) => {
    if (!fingers.delete(e.pointerId)) return
    if (performance.now() - release > 85 || view.reduce) view.vx = view.vy = 0
    if (drag || fingers.size || performance.now() - time > 730) return
    const x = e.clientX,
      y = e.clientY,
      p = view.pick(x, y)
    if (placing) {
      if (p) ghost(placing.kind, p, placing.angle, placing.id)
      else notice('请轻点星球的表面。')
      return
    }
    const id = view.hit(x, y)
    if (id) {
      mapItem(id)
      return
    }
    if (p && performance.now() - lastTap < 330) view.focus(p, 2.27)
    lastTap = performance.now()
  }
  f.onpointercancel = (e) => {
    drag = true
    fingers.delete(e.pointerId)
  }
  f.onwheel = (e) => {
    e.preventDefault()
    wake()
    view.des = clamp(view.des * Math.exp(-e.deltaY * 0.0011), 0.76, 3.9)
  }
  document.addEventListener('visibilitychange', () => {
    fingers.clear()
    drag = true
    view.vx = view.vy = 0
    if (document.hidden) {
      bg.pause()
      air.pause()
      if (world.stage && !replacing) commit()
    } else {
      if (volume) bg.play().catch(() => {})
      if (world.stage === 3) change()
    }
  })
  window.addEventListener('online', () => DB.upload(world))
}
async function start() {
  const saved = await DB.load()
  world =
    saved || newWorld(DB.look && !DB.card ? 'f888b9a73690ab3ef951c7e1be2b4337' : undefined, DB.look && !DB.card)
  if (world.until === -1) {
    world.weather = -1
    world.until = 0
  }
  if (world.time > Date.now() + 180000) notice('设备时间比上次早，已保留成长进度。')
  advance(world)
  view = new View(world, DB.look && !DB.card)
  bind()
  if (!world.stage) introScreen()
  else if (world.stage === 1) playIntro()
  else if (world.stage === 2) {
    intro.hidden = true
    nameWorld()
  } else {
    main.hidden = false
    intro.hidden = true
    hud()
    wake()
    if (!saved || DB.card) commit()
    if (world.story === 2 && !world.photo)
      portrait().then((p) => {
        world.photo = p
        commit()
      })
    const d = day(world)
    if ((d >= 7 && !world.week) || (d >= 30 && !world.month)) {
      setTimeout(async () => {
        if (!opened && !placing) {
          const pic = await portrait()
          if (!world.week) world.week = pic
          if (d >= 30) world.month = pic
          commit()
        }
      }, 1400)
    }
  }
  if (!DB.available()) notice(DB.status)
  if (!isSecureContext && world.stage === 3) notice('局域网试玩 · 离开前请在设置中加密备份。')
  if ('serviceWorker' in navigator)
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => (offline = true))
      .catch(() => {})
  setInterval(() => {
    if (world.stage !== 3 || document.hidden) return
    advance(world)
    if (!placing) view.refresh()
    hud()
  }, 60000)
}
start().catch((e) => {
  intro.innerHTML = '<p>暂时打不开星球<br>' + esc(e.message) + '</p>'
  console.error(e)
})
