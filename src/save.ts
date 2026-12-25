import { check, uid, type World, newWorld } from './world.ts'
export const look = new URLSearchParams(location.search).has('look')
const key = location.hash.match(/^#gift=([a-f0-9]{32})$/)?.[1]
export const slot = key || (look ? 'winter' : 'home')
export const card = !!key
const clone = (s: World): World =>
  typeof structuredClone === 'function' ? structuredClone(s) : JSON.parse(JSON.stringify(s))
let db: IDBDatabase | undefined
export let status = '本机保存',
  recovery = '',
  rev = 0
export const available = () => !!db
let pending = Promise.resolve(),
  timer = 0,
  conflict = false
export async function load() {
  try {
    db = await new Promise<IDBDatabase>((ok, fail) => {
      const r = indexedDB.open('snowletter', 1)
      r.onupgradeneeded = () => r.result.createObjectStore('worlds')
      r.onsuccess = () => ok(r.result)
      r.onerror = () => fail(r.error)
    })
  } catch {
    status = '本机存储不可用，请导出备份'
    return
  }
  let read = false
  for (const x of [slot, slot + '-previous', slot + '-last']) {
    const record = await get(x)
    if (record) {
      read = true
      try {
        const s = check(record.s)
        recovery = record.recovery
        rev = record.rev
        if (x !== slot) status = '已从历史存档恢复'
        return s
      } catch {}
    }
  }
  if (read) throw Error('现有存档无法打开，已停止写入。请用原备份恢复。')
}
export function get(k: string) {
  return new Promise<any>((ok, fail) => {
    const r = db!.transaction('worlds').objectStore('worlds').get(k)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => fail(r.error)
  })
}
export const previous = async () => {
  const r = (await get(slot + '-rollback')) || (await get(slot + '-last'))
  return r ? check(r.s) : null
}
export async function protect(s: World) {
  if (!db) throw Error('存储不可用，不能覆盖进度。')
  await pending.catch(() => {})
  await new Promise<void>((ok, fail) => {
    const tx = db!.transaction('worlds', 'readwrite')
    tx.objectStore('worlds').put({ s: clone(s), rev, recovery }, slot + '-rollback')
    tx.oncomplete = () => ok()
    tx.onabort = () => fail(Error('无法保留原档，恢复已取消。'))
  })
}
export function save(s: World, sync = true) {
  if (!db) return Promise.reject(Error(status))
  const copy = clone(check(s))
  pending = pending
    .catch(() => {})
    .then(
      () =>
        new Promise<void>((ok, fail) => {
          const tx = db!.transaction('worlds', 'readwrite'),
            store = tx.objectStore('worlds')
          const r = store.get(slot)
          r.onsuccess = () => {
            if (r.result) {
              const prev = store.get(slot + '-previous')
              prev.onsuccess = () => {
                if (prev.result) store.put(prev.result, slot + '-last')
                store.put(r.result, slot + '-previous')
              }
            }
            store.put({ s: copy, rev, recovery }, slot)
          }
          tx.oncomplete = () => {
            if (!card) status = '已保存在这台设备'
            ok()
          }
          tx.onabort = () => fail(Error('未能写入，请立即导出备份。'))
        }),
    )
  if (card && sync && recovery && !conflict) {
    clearTimeout(timer)
    timer = window.setTimeout(() => upload(s), 850)
  }
  return pending
}
const bytes = new TextEncoder()
const b64 = (data: ArrayBuffer | Uint8Array) => {
  const a = new Uint8Array(data as ArrayBuffer)
  let v = ''
  for (let i = 0; i < a.length; i += 8192) v += String.fromCharCode(...a.subarray(i, i + 8192))
  return btoa(v)
}
const raw = (v: string) => Uint8Array.from(atob(v), (x) => x.charCodeAt(0))
async function secret(pass: string, salt: Uint8Array<ArrayBuffer>) {
  if (!crypto.subtle) throw Error('加密备份需要在本机或 HTTPS 下打开。')
  const k = await crypto.subtle.importKey('raw', bytes.encode(pass), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    k,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
export async function pack(s: World, pass: string) {
  if (pass.length < 8) throw Error('请设置至少 8 位备份密码。')
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12))
  const plain = bytes.encode(JSON.stringify(s))
  const data = crypto.subtle
    ? await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await secret(pass, salt), plain)
    : (await (await import('./portable.ts')).portable(pass, salt, iv)).encrypt(plain)
  return ['snow', b64(salt), b64(iv), b64(data)].join('.')
}
export async function unpack(text: string, pass: string) {
  if (text.length > 9000000) throw Error('备份过大')
  try {
    const [v, s, i, b] = text.trim().split('.')
    if (v !== 'snow') throw Error()
    const data = crypto.subtle
      ? await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(i) }, await secret(pass, raw(s)), raw(b))
      : (await (await import('./portable.ts')).portable(pass, raw(s), raw(i))).decrypt(raw(b))
    return check(JSON.parse(new TextDecoder().decode(data)))
  } catch {
    throw Error('密码不对或备份已损坏，原星球没有变化。')
  }
}
async function api(method: string, pass: string, backup?: string, seed?: string) {
  const proof = Array.from(
    new Uint8Array(await crypto.subtle.digest('SHA-256', bytes.encode('card-owner/' + pass))),
    (c) => c.toString(16).padStart(2, '0'),
  ).join('')
  const r = await fetch('/api/' + method, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ proof, key, rev, backup, seed }),
  })
  if (r.status === 403) throw Error('已经有人拆开了这份礼物。请用原设备或恢复码进入。')
  if (r.status === 409) {
    conflict = true
    throw Error('另一台设备有更新，请先导出本机进度，再恢复最新备份。')
  }
  if (!r.ok) throw Error('暂时无法读取这张卡片，请检查网络或卡片。')
  return r.json()
}
export async function claim(pass?: string, initial?: World) {
  if (!db || !crypto.subtle) throw Error('领取需要可用的本地存储和安全连接。')
  let owner = pass || localStorage.getItem('claim-' + slot) || uid()
  if (!pass) localStorage.setItem('claim-' + slot, owner)
  const r = await api(pass ? 'restore' : 'claim', owner, undefined, initial?.seed)
  if (initial && initial.seed !== r.seed) throw Error('这张卡已绑定其他星球。')
  const s = r.backup ? await unpack(r.backup, owner) : initial || newWorld(r.seed)
  recovery = owner
  rev = r.rev
  conflict = false
  await save(s)
  return s
}
let busy = false
export async function upload(s: World) {
  if (!card || !recovery || busy || conflict) return
  busy = true
  try {
    const json = JSON.stringify(s)
    const r = await api('save', recovery, await pack(s, recovery))
    rev = r.rev
    status = '已加密同步'
    await save(s, false)
    if (json !== JSON.stringify(s)) {
      clearTimeout(timer)
      timer = window.setTimeout(() => upload(s), 900)
    }
  } catch (e) {
    status = conflict ? String(e) : '同步未完成 · 本机已保留'
  } finally {
    busy = false
  }
}
